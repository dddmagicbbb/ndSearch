from fastapi import APIRouter
from typing import Dict, Any, List

router = APIRouter()

@router.get("/")
async def get_graph(node_id: str = None):
    """
    Neo4j 그래프 데이터 조회 엔드포인트
    (현재는 시각화 연동을 위한 더미 데이터 반환)
    """
    # 실제 구현 시 Neo4j 드라이버를 통해 관계 쿼리 수행
    return {
        "nodes": [
            {"id": "PART-1", "label": "냉각 모듈", "type": "Part"},
            {"id": "PROJ-A", "label": "K-Next Gen", "type": "Project"},
            {"id": "DWG-1", "label": "Housing.pdf", "type": "Drawing"},
        ],
        "links": [
            {"source": "PART-1", "target": "PROJ-A", "rel": "USED_IN"},
            {"source": "PART-1", "target": "DWG-1", "rel": "DETAILED_BY"},
        ]
    }
