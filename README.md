# ANTIGRVITY: AI 기반 사내 데이터 통합 검색 플랫폼

**"지식의 무게를 덜다."**  
ANTIGRVITY는 PLM, ERP, 파일 서버 등 기업 내 분산된 데이터를 통합하여, 그래프 기반의 관계 분석과 LLM 기반의 자연어 요약(RAG)을 제공하는 차세대 검색 시스템입니다.

---

## 🚀 빠른 시작 (Quick Start)

이 프로젝트는 Docker 컨테이너 기반으로 설계되어 있어, 복잡한 설치 과정 없이 단일 명령어로 실행할 수 있습니다.

### 1. 필수 조건 (Prerequisites)
- **Docker** 및 **Docker Compose**가 설치되어 있어야 합니다. (Docker Desktop 권장)
- 최소 권장 사양: RAM 8GB 이상 (OpenSearch 및 LLM 구동 시 필요)

### 2. 실행 명령어 (Run)

터미널(PowerShell 또는 CMD)에서 프로젝트 루트 폴더로 이동한 후, 아래 명령어를 실행하세요.

```powershell
# 백그라운드 모드(-d)로 컨테이너 빌드 및 실행
docker-compose up --build -d
```

> **참고**: 처음 실행 시 Docker 이미지를 빌드하고 다운로드하는 데 시간이 다소 걸릴 수 있습니다 (5~10분).

### 3. 종료 명령어 (Stop)

시스템을 종료하려면 다음 명령어를 사용하세요.

```powershell
docker-compose down
```

---

## 🖥️ 접속 정보 (Access Points)

시스템이 정상적으로 가동되면, 브라우저를 통해 아래 주소로 접속할 수 있습니다.

| 서비스 | URL | 설명 |
|---|---|---|
| **프론트엔드 (UI)** | [http://localhost:3000](http://localhost:3000) | 메인 검색 화면 및 결과 페이지 |
| **백엔드 (API Docs)** | [http://localhost:8000/docs](http://localhost:8000/docs) | Swagger UI를 통한 API 테스트 |
| **OpenSearch Dashboards** | [http://localhost:5601](http://localhost:5601) | 데이터 인덱스 시각화 및 관리 |
| **Neo4j Browser** | [http://localhost:7474](http://localhost:7474) | 그래프 데이터베이스 관리 (ID/PW: `neo4j` / `password123`) |

---

## 🛠️ 주요 기능

- **통합 검색**: PLM, ERP 데이터 및 파일 내 텍스트(OCR) 통합 검색
- **AI 요약 (RAG)**: 검색 결과를 바탕으로 LLM(Ollama)이 요약 답변 생성
- **지식 그래프**: 부품, 프로젝트, 도면 간의 연관 관계 시각화
- **보안**: 사내망(On-Premise) 구동 및 권한 기반 필터링 구조 설계

## ⚠️ 트러블슈팅

**Q. `docker-compose` 명령어를 찾을 수 없어요.**
A. Docker Desktop이 실행 중인지 확인하고, 환경 변수(PATH)에 Docker 경로가 포함되어 있는지 확인해주세요.

**Q. "Search fetch error"가 발생해요.**
A. 백엔드 서버(localhost:8000)가 완전히 켜지기 전에 프론트엔드가 먼저 로드되었을 수 있습니다. 잠시 기다린 후 새로고침(F5) 해보세요.
