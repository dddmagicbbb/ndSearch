from opensearchpy import OpenSearch
from app.core.config import settings
from typing import List, Dict, Any

class SearchService:
    """
    OpenSearch와 상호작용하여 문서 검색 및 인덱싱을 담당하는 서비스 클래스입니다.
    키워드 검색(BM25)과 벡터 검색(k-NN)을 결합한 하이브리드 검색을 수행합니다.
    """
    def __init__(self):
        # OpenSearch 클라이언트 초기화
        # 개발 환경에서는 SSL 인증서 검증을 무시하도록 설정되어 있습니다.
        self.client = OpenSearch(
            hosts=[settings.OPENSEARCH_URL],
            use_ssl=False,
            verify_certs=False,
            ssl_assert_hostname=False,
            ssl_show_warn=False,
        )

    async def hybrid_search(self, query_text: str, index_name: str = "antigravity-index") -> List[Dict[str, Any]]:
        """
        BM25(키워드) + Vector(의미) 하이브리드 검색을 수행합니다.
        
        Args:
            query_text (str): 사용자의 검색어
            index_name (str): 검색할 인덱스 이름 (기본값: antigravity-index)

        Returns:
            List[Dict[str, Any]]: 검색 결과 리스트 (score 포함)
        """
        # TODO: 실제 구현 시 임베딩 모델(BGE-M3 등)을 호출하여 쿼리 텍스트를 벡터로 변환해야 합니다.
        # 현재는 테스트를 위해 1024차원의 더미 벡터를 사용합니다.
        dummy_vector = [0.1] * 1024 

        # OpenSearch 하이브리드 검색 쿼리 구성
        # 1. match: 텍스트 기반 키워드 검색
        # 2. knn: 벡터 기반 의미 검색
        query = {
            "size": 10,  # 반환할 최대 문서 개수
            "query": {
                "hybrid": {
                    "queries": [
                        {
                            "match": {
                                "content": query_text
                            }
                        },
                        {
                            "knn": {
                                "embedding": {
                                    "vector": dummy_vector,
                                    "k": 10
                                }
                            }
                        }
                    ]
                }
            }
        }

        try:
            response = self.client.search(index=index_name, body=query)
            return self._format_results(response)
        except Exception as e:
            print(f"Search error: {e}")
            return []

    def _format_results(self, response: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        OpenSearch의 원본 응답을 프론트엔드에서 사용하기 쉬운 형태로 포맷팅합니다.
        """
        results = []
        # hits.hits 배열을 순회하며 필요한 정보만 추출
        for hit in response.get("hits", {}).get("hits", []):
            results.append({
                "id": hit.get("_id"),
                "score": hit.get("_score"),  # 검색 정확도 점수
                "source": hit.get("_source") # 문서 원본 데이터 (title, content 등)
            })
        return results

    async def index_document(self, document: Dict[str, Any], index_name: str = "antigravity-index") -> Dict[str, Any]:
        """
        문서를 OpenSearch 인덱스에 저장 (Upsert)합니다.
        
        Args:
            document (Dict): 저장할 문서 데이터 (title, content 등 포함)
            index_name (str): 인덱스 이름
            
        Returns:
            Dict: 인덱싱 결과 응답
        """
        # TODO: 문서 내용을 벡터로 변환하여 'embedding' 필드에 추가해야 합니다.
        document["embedding"] = [0.1] * 1024
        
        # 문서 인덱싱 요청 (refresh=True는 즉시 검색 가능하게 함 - 성능 주의)
        response = self.client.index(
            index=index_name,
            body=document,
            refresh=True
        )
        return response

search_service = SearchService()
