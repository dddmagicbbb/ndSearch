# ANTIGRVITY 시스템 접속 및 키 정보

프로젝트 개발 및 운영에 필요한 주요 시스템의 접속 주소와 계정 정보입니다.

## 🖥️ 사용자 인터페이스 (Frontend & Backend)

| 서비스 | 접속 주소 (URL) | 설명 | 비고 |
|---|---|---|---|
| **Frontend UI** | [http://localhost:3000](http://localhost:3000) | 메인 검색 웹 애플리케이션 | |
| **Backend API** | [http://localhost:8000](http://localhost:8000) | FastAPI 백엔드 서버 | |
| **API 문서 (Swagger)** | [http://localhost:8000/docs](http://localhost:8000/docs) | API 명세 및 테스트 도구 | |

---

## 💾 데이터베이스 & 검색 엔진 (Database & Search)

### Neo4j (Graph DB)
- **Browser UI**: [http://localhost:7474](http://localhost:7474)
- **Bolt Port**: `localhost:7687`
- **관리자 계정**:
  - ID: `neo4j`
  - PW: `password123`
- **설명**: 부품, 프로젝트, 도면 간의 관계 데이터 저장소

### OpenSearch (Vector & Text Search)
- **API Endpoint**: [http://localhost:9200](http://localhost:9200)
- **Dashboards**: [http://localhost:5601](http://localhost:5601)
- **기본 계정**: `admin` / `admin` (현재 개발 환경설정에 따라 비활성화 가능성 있음)
- **설명**: 텍스트 및 벡터 임베딩 저장소

---

## 🤖 AI & 유틸리티 (AI Models & Tools)

### Ollama (Local LLM)
- **API Endpoint**: [http://localhost:11434](http://localhost:11434)
- **사용 모델**: `llama3` (또는 설정된 모델)
- **설명**: 로컬 환경에서 구동되는 대형 언어 모델 (LLM)

### LibreTranslate (Translation)
- **UI & API**: [http://localhost:5000](http://localhost:5000)
- **설명**: 오픈소스 기계 번역 엔진 (다국어 지원)

---

## 🔑 주요 환경 변수 (Environment Variables)

`docker-compose.yml` 및 `.env` 파일에서 관리되는 주요 키 값입니다.

```bash
# 데이터베이스 접속 정보
NEO4J_URI=bolt://neo4j:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password123

OPENSEARCH_URL=http://opensearch:9200

# AI 모델 접속 정보
OLLAMA_BASE_URL=http://ollama:11434
TRANSLATE_API_URL=http://translate:5000
```
