from fastapi import APIRouter, HTTPException, Body
from app.services.graph_service import graph_service
from typing import List, Optional
from pydantic import BaseModel

router = APIRouter()

class DocumentType(BaseModel):
    type_id: str
    name: str
    description: Optional[str] = None

@router.get("/")
async def get_document_types():
    """모든 문서 유형 조회"""
    query = "MATCH (t:DocumentType) RETURN t"
    with graph_service.driver.session() as session:
        result = session.run(query)
        return [record['t'] for record in result]

@router.post("/")
async def create_document_type(dtype: DocumentType):
    """문서 유형 생성"""
    query = """
    MERGE (t:DocumentType {type_id: $type_id})
    SET t.name = $name, t.description = $description
    RETURN t
    """
    with graph_service.driver.session() as session:
        result = session.run(query, type_id=dtype.type_id, name=dtype.name, description=dtype.description)
        return result.single()['t']

@router.delete("/{type_id}")
async def delete_document_type(type_id: str):
    """문서 유형 삭제"""
    query = "MATCH (t:DocumentType {type_id: $type_id}) DELETE t"
    with graph_service.driver.session() as session:
        session.run(query, type_id=type_id)
    return {"message": "Deleted"}
