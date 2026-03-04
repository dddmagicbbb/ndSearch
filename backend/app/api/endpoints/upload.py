from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.ocr_service import ocr_service
from app.services.search_service import search_service
from app.services.graph_service import graph_service
import os
import shutil

router = APIRouter()

@router.post("/")
async def upload_file(file: UploadFile = File(...)):
    """
    로컬 문서를 업로드하여 RAG 시스템에 등록합니다.
    1. 파일 시스템에 저장
    2. 텍스트 추출 (OCR)
    3. OpenSearch 인덱싱
    4. Neo4j 그래프 노드 생성
    """
    try:
        # 1. 파일 시스템에 저장
        upload_dir = "uploads"
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, file.filename)
        
        with open(file_path, "wb") as buffer:
            # UploadFile은 spooled temporary file이므로 read() 후 다시 seek(0) 필요할 수 있음
            # 하지만 여기서는 copyfileobj 대신 read/write 사용
            await file.seek(0)
            content_bytes = await file.read()
            buffer.write(content_bytes)
            
        # 2. 텍스트 추출 (OCR)
        # 파일 포인터 리셋
        await file.seek(0)
        content = await ocr_service.extract_text(file)
        
        if not content:
            raise HTTPException(status_code=400, detail="텍스트를 추출할 수 없는 파일입니다.")

        # 3. 메타데이터 생성 & OpenSearch 인덱싱
        document = {
            "title": file.filename,
            "content": content,
            "type": "LocalFile",
            "source_uri": f"file://{os.path.abspath(file_path)}"
        }
        result = await search_service.index_document(document)

        # 4. Neo4j 그래프 노드 생성
        await graph_service.create_document_node(
            filename=file.filename,
            path=file_path,
            file_type=file.content_type or "unknown"
        )
        
        return {
            "message": "파일이 성공적으로 업로드 및 등록되었습니다.",
            "filename": file.filename,
            "path": file_path,
            "index_id": result.get("_id")
        }

    except Exception as e:
        print(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=f"업로드 처리 중 오류 발생: {str(e)}")
