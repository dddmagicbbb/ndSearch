from fastapi import APIRouter, Query
from app.services.search_service import search_service
from app.services.llm_service import llm_service
from typing import Dict, Any

router = APIRouter()

@router.get("/")
async def search(q: str = Query(..., min_length=1)):
    """
    통합 검색 API 엔드포인트
    
    Flow:
    1. 사용자 검색어 수신 (Query Parameter q)
    2. SearchService를 호출하여 OpenSearch 하이브리드 검색 수행
    3. 검색 결과가 존재할 경우, LLMService를 호출하여 AI 요약 생성 (RAG)
    4. 원본 검색 결과와 AI 요약을 함께 반환
    """
    # 1. 문서 검색 (Hybrid Search)
    # 키워드 점수와 벡터 유사도 점수를 결합하여 상위 문서를 가져옴
    search_results = await search_service.hybrid_search(q)
    
    # 2. AI 요약 생성 (RAG)
    # 검색된 문서를 컨텍스트로 LLM에 질의하여 답변 생성
    ai_summary = "검색 결과가 충분하지 않아 요약을 생성할 수 없습니다."
    if search_results:
        # 검색 결과가 있을 때만 LLM 호출 (비용 및 시간 절약)
        ai_summary = await llm_service.generate_answer(q, search_results)
    
    return {
        "query": q,
        "ai_summary": ai_summary, # LLM이 생성한 자연어 답변
        "results": search_results # 원본 문서 리스트 (제목, 내용, 점수 등)
    }
