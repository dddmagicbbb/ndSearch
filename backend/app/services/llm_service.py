import httpx
from app.core.config import settings
from typing import List, Dict, Any

class LLMService:
    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL

    async def generate_answer(self, query: str, context_docs: List[Dict[str, Any]]) -> str:
        """
        검색된 문서를 바탕으로 Ollama를 사용하여 답변 생성 (RAG)
        """
        context_text = "\n".join([doc["source"].get("content", "") for doc in context_docs])
        
        prompt = f"""
        당신은 사내 전문가들을 돕는 지능형 AI 어시스턴트 ANTIGRVITY입니다.
        아래 제공된 [문서 내용]을 바탕으로 사용자의 [질문]에 대해 전문적이고 명확하게 답변해 주세요.
        답변 시 문서에 없는 내용은 추측하지 마세요.

        [문서 내용]:
        {context_text}

        [질문]:
        {query}

        [답변]:
        """

        payload = {
            "model": "llama3",
            "prompt": prompt,
            "stream": False
        }

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(f"{self.base_url}/api/generate", json=payload, timeout=30.0)
                response.raise_for_status()
                return response.json().get("response", "답변을 생성할 수 없습니다.")
            except Exception as e:
                print(f"LLM error: {e}")
                return f"AI 서비스 응답 오류: {str(e)}"

llm_service = LLMService()
