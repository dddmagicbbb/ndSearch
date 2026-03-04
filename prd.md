[PRD] ANTIGRVITY: AI 기반 사내 데이터 통합 검색 플랫폼

1. 프로젝트 개요

ANTIGRVITY는 PLM, PMS, ERP 및 파일 서버에 분산된 기업의 핵심 자산을 하나로 연결하는 차세대 통합 검색 시스템입니다. 단순한 키워드 매칭을 넘어, 그래프 DB를 통한 데이터 간의 관계 분석과 LLM을 활용한 자연어 질의응답(RAG)을 통해 설계 및 관리 효율을 극대화합니다.

2. 제품 비전 및 목표

비전: "모든 사내 지식에 중력의 제한 없이 접근하는 경험"

핵심 목표:

데이터 사일로(Silo) 제거: 부서별/시스템별로 단절된 데이터의 통합.

지능형 검색: 도면 내 텍스트(OCR) 및 자연어 의미 검색 구현.

관계 기반 탐색: Neo4j를 활용한 BOM 및 프로젝트 연관 관계 시각화.

보안 최적화: 100% 오픈 소스 및 온프레미스 구축을 통한 기업 기밀 유지 및 철저한 권한 제어.

3. 핵심 기능 (Key Features)

3.1. 통합 및 하이브리드 검색

통합 검색: PLM, ERP, 파일 서버 내 메타데이터와 본문 내용 통합 인덱싱.

하이브리드 모드: 정확한 부품 번호 매칭(BM25)과 의미론적 질문(Vector Search)의 조합.

자연어 질의 (RAG): 사용자의 질문에 대해 검색된 정보를 요약하여 답변 제공.

3.2. 도면 및 이미지 지능화 (OCR)

도면 분석: 도면 파일(PDF, 이미지) 내의 표제란 및 주기 사항을 OCR로 추출하여 검색 대상에 포함.

유사 이미지 검색: 특정 도면과 유사한 형상을 가진 과거 설계 도면 추천.

3.3. 관계 기반 데이터 시각화

그래프 탐색: Neo4j를 연동하여 특정 부품이 사용된 모든 프로젝트와 설계 이력을 네트워크 그래프로 표시.

BOM 구조 추적: 상위/하위 어셈블리 관계를 직관적으로 탐색.

3.4. 권한 기반 보안 및 접근 제어 (Security & ACL)

시스템 수준 필터링: 사용자가 접근 권한이 없는 시스템은 검색 대상에서 원천적으로 제외.

문서/데이터 레벨 보안: 사내 시스템의 권한 체계를 검색 인덱스(OpenSearch)에 동기화하여 실시간 필터링.

실시간 권한 검증: 검색 요청 시마다 사내 인증 시스템(AD/LDAP)과 연동하여 보안 그룹별 권한 확인.

4. 화면 디자인 및 스타일 가이드

4.1. 디자인 컨셉: "Fluid & Weightless"

Concept: 방대한 데이터의 무게감을 덜어내고 사용자가 정보 사이를 자유롭게 유영할 수 있는 환경 제공.

Tone & Manner: 미니멀리즘, 고도의 전문성, 신뢰감 있는 인터페이스.

4.2. 컬러 팔레트 (Color Palette)

Primary: Space Blue (#0F172A) - 깊은 신뢰감과 기술적 안정성 상징.

Point: Cyan Mist (#22D3EE) - 중력을 거스르는 가벼움과 미래 지향적 느낌.

Neutral: Slate Gray (#64748B) / Off-White (#F8FAFC) - 가독성 확보를 위한 배경 및 텍스트 컬러.

Status: Success(Green), Warning(Amber), Error(Rose).

4.3. 주요 화면 설계 (Screen Design)

메인 검색 화면 (Home):

화면 중앙에 '플로팅' 스타일의 대형 검색바 배치.

배경은 은은한 그라데이션을 활용하여 공간감 부여.

검색 결과 화면 (Search Results):

3단 레이아웃: (좌) 필터 영역, (중) 검색 결과 및 AI 요약 답변, (우) 퀵 프리뷰 및 그래프 요약.

검색 결과 카드는 데이터 출처별 태그(PLM, ERP 등)를 명확히 표시.

통합 뷰어 및 그래프 모드 (Viewer & Graph):

전체 화면 뷰어 모드 지원.

Neo4j 그래프는 부드러운 애니메이션을 적용하여 노드 간 관계를 시각화.

4.4. 스타일 상세

Typography: Sans-serif 계열(Noto Sans KR)을 사용하여 명확한 가독성 확보.

Components: 모든 버튼과 카드에는 rounded-lg (8px~12px) 이상의 둥근 모서리 적용.

Interaction: 마우스 호버 시 포인트 컬러(Cyan Mist)를 활용한 부드러운 강조 효과.

5. 기술 스택 (100% Open Source)

5.1. 인프라 및 저장소

Search Engine: OpenSearch 2.x (Keyword + Vector Store + Security Plugin)

Graph DB: Neo4j Community Edition

Backend: FastAPI (Python 3.10+)

Frontend: Next.js / Tailwind CSS

5.2. AI 및 데이터 처리

LLM Serving: Ollama (Llama 3 8B 4-bit Quantized)

Embedding: BGE-M3 (Multi-lingual)

OCR: Tesseract OCR / EasyOCR

Translation: LibreTranslate

6. 개발 환경 및 제약 사항

Target HW: CPU 32GB, GPU 8GB VRAM, NVME 1TB.

VRAM 관리: LLM과 Embedding 모델의 효율적 공유 및 OCR 동적 할당.

보안: 100% 사내망(On-premise) 구동, AD 연동 RBAC 구현.

7. 사용자 시나리오 (Use Case)

엔지니어: "지난 3년간 개발된 엔진 냉각 장치 중 알루미늄 재질이 사용된 도면 다 보여줘." (권한 필터 적용 결과만 노출)

관리자: "현재 A 프로젝트의 지연 사유와 관련된 설계 변경 이력을 그래프로 보여줘."

구매팀: "특정 부품과 유사한 과거 부품 리스트 추출해줘." (권한 없는 시스템의 단가 등은 자동 가림)

8. 릴리즈 계획 (Release Plan)

1단계: 환경 설정 및 API 연동 (완료 목표: Sprint 1)

기초 인프라(Docker, OpenSearch, Neo4j) 구축.

사내 시스템(PLM, ERP 등) 데이터 수집 API 및 ETL 파이프라인 설계.

2단계: 프론트엔드 UI 개발 (완료 목표: Sprint 2)

"Fluid & Weightless" 컨셉 기반의 검색 결과 화면 및 통합 뷰어 개발.

필터링 시스템 및 그래프 시각화 컴포넌트 구현.

3단계: 백엔드 로직 구현 (완료 목표: Sprint 3)

하이브리드 검색 알고리즘 및 자연어 질의(RAG) 엔진 구축.

OCR 텍스트 추출 엔진 및 사내 AD 권한 연동 필터링 로직 구현.

4단계: 통합 및 배포 (완료 목표: Sprint 4)

전체 시스템 통합 테스트 및 성능 최적화(VRAM 효율화).

사내 온프레미스 서버 배포 및 최종 사용자 교육/피드백 수집.