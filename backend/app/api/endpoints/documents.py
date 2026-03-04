from fastapi import APIRouter, HTTPException, Body, Form, UploadFile, File, Header, Depends
from app.services.graph_service import graph_service
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import os

router = APIRouter()

class DocumentCreate(BaseModel):
    title: str
    creator: str
    type_id: str = "GENERAL" # 기본 유형
    initial_version: str = "v1.0"
    initial_status: str = "Draft"
    remarks: Optional[str] = None

class DocumentVersionAdd(BaseModel):
    version: str
    status: str
    remarks: Optional[str] = None
    file_path: Optional[str] = None
    file_size: Optional[int] = 0

class DocumentStatusUpdate(BaseModel):
    status: str

@router.get("/")
async def get_documents(
    x_user_id: Optional[str] = Header(None, alias="X-User-Id"),
    x_role: Optional[str] = Header(None, alias="X-Role")
):
    """
    모든 문서 목록 조회 (최신 버전 정보 포함)
    - ADMIN: 모든 문서 조회 가능
    - USER: Approved, Pending 문서 + 본인이 작성한 Draft 문서 조회
    - GUEST: Approved 문서만 조회 (검색은 별도 API) -> 여기서는 권한에 따라 리스트 제어
    """
    try:
        documents = await graph_service.get_all_documents()
        
        filtered_docs = []
        for doc in documents:
            # Neo4j DateTime 변환
            if doc.get('created_at'):
                doc['created_at'] = str(doc['created_at'])
            
            status = doc.get('status')
            creator = doc.get('creator') # 실제로는 creator ID가 필요할 수 있으나 이름으로 비교하거나 별도 ID 저장 필요. 현재는 creator가 이름임. 
            # *주의*: 현재 시스템은 creator에 이름을 저장함. ID로 비교하려면 노드 구조 변경 필요. 
            # 임시로 이름이 같거나, x_role이 ADMIN이면 허용. 
            # 하지만 x_user_id(로그인 ID)와 creator(이름) 매칭이 안됨.
            # 해결책: creator 필드에 user_id를 저장하거나, creator_id 필드를 추가해야 함.
            # 현재는 간단히 'Admin' 권한이거나 status != 'Draft' 인 경우만 반환하도록 1차 필터.
            # 본인 Draft 확인을 위해서는 creator 저장 시 user_id를 저장했어야 함.
            # -> create_document 수정 필요. 우선은 로직만 구성.
            
            is_admin = x_role == "ADMIN"
            is_creator = False # 추후 creator_id 추가 시 비교: doc.get('creator_id') == x_user_id
            
            # Draft 문서는 관리자만 볼 수 있게 우선 처리 (User 본인 Draft는 creator_id 추가 후 적용)
            if status == 'Draft':
                if is_admin:
                    filtered_docs.append(doc)
            else:
                filtered_docs.append(doc)
                
        return filtered_docs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{doc_id}")
async def get_document_detail(doc_id: str):
    """
    특정 문서의 상세 정보 및 버전 이력 조회
    """
    try:
        document = await graph_service.get_document_detail(doc_id)
        if not document:
             raise HTTPException(status_code=404, detail="문서를 찾을 수 없습니다.")
        
        # Neo4j DateTime 변환
        if document.get('created_at'):
            document['created_at'] = str(document['created_at'])
            
        for version in document.get('versions', []):
            if version and version.get('uploaded_at'):
                version['uploaded_at'] = str(version['uploaded_at'])
                
        return document
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/")
async def create_document(
    title: str = Form(...),
    creator: str = Form(...),
    type_id: str = Form("GENERAL"),
    remarks: Optional[str] = Form(None),
    files: List[UploadFile] = File(...),  # 다중 파일
    x_user_id: Optional[str] = Header(None, alias="X-User-Id") # 작성자 ID (Draft 식별용)
):
    r"""
    문서 생성 (마스터 노드 -> 버전 -> 파일 첨부)
    파일은 D:\upload\YYYYMMDD\ 폴더에 유니크 숫자로 저장됨
    """
    try:
        # 1. 날짜 기반 폴더 생성
        from datetime import datetime
        import time
        
        current_date = datetime.now().strftime("%Y%m%d")
        upload_base = "uploads"  # Docker 컨테이너 내부 경로
        upload_dir = os.path.join(upload_base, current_date)
        
        if not os.path.exists(upload_dir):
            os.makedirs(upload_dir, exist_ok=True)
        
        # 2. 파일 저장 (확장자 없는 유니크 숫자)
        saved_attachments = []
        
        for file in files:
            # 유니크 파일명 생성 (타임스탬프 + 카운터)
            unique_id = f"{int(time.time() * 1000000)}"  # 마이크로초 타임스탬프
            file_path = os.path.join(upload_dir, unique_id)
            
            # 파일 내용 읽기 및 저장
            content = await file.read()
            with open(file_path, "wb") as f:
                f.write(content)
                
            file_size = len(content)
            
            # 원본 파일명, 저장 경로, 확장자 정보 저장
            original_name = file.filename
            file_extension = os.path.splitext(original_name)[1]  # 확장자 추출 (예: .pdf)
            
            saved_attachments.append({
                "original_name": original_name,
                "stored_name": unique_id,
                "path": file_path,
                "size": file_size,
                "extension": file_extension
            })

        # 3. 마스터 노드 생성
        master = await graph_service.create_document_master(title, creator, type_id)
        if not master:
             raise HTTPException(status_code=500, detail="문서 마스터 노드 생성 실패")
        
        doc_id = master['d']['doc_id']

        # 4. 초기 버전 생성
        version_result = await graph_service.add_document_version(
            doc_id=doc_id,
            version="v1.0",
            status="Draft",
            remarks=remarks
        )
        
        if not version_result:
            raise HTTPException(status_code=500, detail="문서 버전 생성 실패")

        # 5. 첨부파일 연결
        version_node_id = version_result['v_id']
        await graph_service.add_attachments(version_node_id, saved_attachments)
        
        return {"message": "문서가 등록되었습니다.", "doc_id": doc_id, "file_count": len(saved_attachments)}
    except Exception as e:
        print(f"Error creating document: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{doc_id}/versions")
async def add_version(
    doc_id: str,
    version: str = Form(...),
    remarks: Optional[str] = Form(None),
    status: str = Form("Draft"),
    files: List[UploadFile] = File(...),
    x_role: Optional[str] = Header(None, alias="X-Role")
):
    """
    문서에 새로운 버전 추가 (개정)
    """
    try:
        # 1. 상태 체크: 현재 최신 버전이 Pending이면 개정 불가
        doc_detail = await graph_service.get_document_detail(doc_id)
        if doc_detail and doc_detail['versions'] and doc_detail['versions'][0]['status'] == 'Pending':
            raise HTTPException(status_code=400, detail="승인 대기 중인 문서는 개정할 수 없습니다.")

        # 2. 파일 저장 로직 (create_document와 동일)
        import os, time
        from datetime import datetime
        current_date = datetime.now().strftime("%Y%m%d")
        upload_base = "uploads"
        upload_dir = os.path.join(upload_base, current_date)
        if not os.path.exists(upload_dir):
            os.makedirs(upload_dir, exist_on_ok=True)

        saved_attachments = []
        for file in files:
            unique_id = f"{int(time.time() * 1000000)}"
            file_path = os.path.join(upload_dir, unique_id)
            content = await file.read()
            with open(file_path, "wb") as f:
                f.write(content)
            
            saved_attachments.append({
                "original_name": file.filename,
                "stored_name": unique_id,
                "path": file_path,
                "size": len(content),
                "extension": os.path.splitext(file.filename)[1]
            })

        # 3. 새로운 버전 생성
        version_result = await graph_service.add_document_version(
            doc_id=doc_id,
            version=version,
            status=status,
            remarks=remarks
        )
        if not version_result:
            raise HTTPException(status_code=404, detail="문서를 찾을 수 없습니다.")

        # 4. 첨부파일 연결
        version_node_id = version_result['v_id']
        await graph_service.add_attachments(version_node_id, saved_attachments)

        return {"message": "새로운 버전이 추가되었습니다.", "version": version}
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error adding version: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{doc_id}/versions/{version}/status")
async def update_status(
    doc_id: str, 
    version: str, 
    status_data: DocumentStatusUpdate,
    x_role: Optional[str] = Header(None, alias="X-Role")
):
    """
    특정 버전의 상태 변경 (예: Draft -> Pending -> Approved)
    - ADMIN 권한 필요
    """
    try:
        # 권한 체크: ADMIN만 상태 변경 가능 (또는 승인 프로세스에 따라 다름)
        # 여기서는 간단히 ADMIN만 Approved로 변경 가능하도록 설정
        if status_data.status == "Approved" and x_role != "ADMIN":
             raise HTTPException(status_code=403, detail="관리자만 승인할 수 있습니다.")

        result = await graph_service.update_version_status(doc_id, version, status_data.status)
        if not result:
            raise HTTPException(status_code=404, detail="해당 문서 또는 버전을 찾을 수 없습니다.")
        return {"message": "상태가 변경되었습니다.", "status": result['v']['status']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
