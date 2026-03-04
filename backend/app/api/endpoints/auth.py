from fastapi import APIRouter, HTTPException, Depends, Body
from app.services.graph_service import graph_service
from app.core.security import security_utils
from pydantic import BaseModel

router = APIRouter()

class UserLogin(BaseModel):
    user_id: str
    password: str

class UserRegister(BaseModel):
    user_id: str
    password: str
    name: str
    role: str = "USER"  # ADMIN or USER

@router.post("/register")
async def register(user: UserRegister):
    """
    (개발용) 사용자 등록
    """
    existing_user = graph_service.get_user(user.user_id)
    if existing_user:
        raise HTTPException(status_code=400, detail="이미 존재하는 사용자 ID입니다.")

    hashed_password = security_utils.get_password_hash(user.password)
    created_user = graph_service.create_user(
        user.user_id, 
        hashed_password, 
        user.name, 
        user.role
    )
    
    if not created_user:
         raise HTTPException(status_code=500, detail="사용자 생성 실패")

    return {"message": "사용자 등록 성공", "user_id": user.user_id}

@router.post("/login")
async def login(user_data: UserLogin):
    """
    로그인: ID/PW 검증 후 사용자 정보 및 Role 반환
    """
    user_record = graph_service.get_user(user_data.user_id)
    if not user_record:
        raise HTTPException(status_code=401, detail="아이디 또는 비밀번호가 일치하지 않습니다.")

    user_node = user_record['u']
    
    if not security_utils.verify_password(user_data.password, user_node['password']):
        raise HTTPException(status_code=401, detail="아이디 또는 비밀번호가 일치하지 않습니다.")

    # 비밀번호 제외하고 반환
    return {
        "user_id": user_node['user_id'],
        "name": user_node['name'],
        "role": user_node['role'],
        "language": user_node.get('language', 'ko')  # 기본값 'ko'
    }
