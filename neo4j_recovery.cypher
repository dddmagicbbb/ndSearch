// 1. 제약 조건 및 인덱스 설정 (데이터 무결성 보장)
CREATE CONSTRAINT user_id_unique IF NOT EXISTS FOR (u:User) REQUIRE u.user_id IS UNIQUE;
CREATE CONSTRAINT doc_id_unique IF NOT EXISTS FOR (d:DocumentMaster) REQUIRE d.doc_id IS UNIQUE;
CREATE CONSTRAINT type_id_unique IF NOT EXISTS FOR (dt:DocumentType) REQUIRE dt.type_id IS UNIQUE;

// 2. 검색을 위한 인덱스 추가
CREATE INDEX doc_title_index IF NOT EXISTS FOR (d:DocumentMaster) ON (d.title);
CREATE INDEX keyword_name_index IF NOT EXISTS FOR (k:Keyword) ON (k.name);

// 3. 초기 문서 유형(DocumentType) 등록
MERGE (t1:DocumentType {type_id: 'DESIGN'}) SET t1.name = '설계서', t1.description = '도면 및 설계 관련 문서';
MERGE (t2:DocumentType {type_id: 'MANUAL'}) SET t2.name = '매뉴얼', t2.description = '사용자 및 기술 매뉴얼';
MERGE (t3:DocumentType {type_id: 'REPORT'}) SET t3.name = '보고서', t3.description = '정기 보고 및 분석 보고서';
MERGE (t4:DocumentType {type_id: 'GENERAL'}) SET t4.name = '일반문서', t4.description = '기타 일반 사무용 문서';

// 4. 초기 사용자(User) 등록 (비밀번호는 암호화 없이 저장된 기초 버전 기준)
MERGE (u1:User {user_id: 'admin'}) 
SET u1.password = 'admin123', 
    u1.name = '시스템 관리자', 
    u1.role = 'ADMIN', 
    u1.language = 'ko',
    u1.created_at = datetime();

MERGE (u2:User {user_id: 'user'}) 
SET u2.password = 'user123', 
    u2.name = '일반 사용자', 
    u2.role = 'USER', 
    u2.language = 'ko',
    u2.created_at = datetime();

// 5. 복구 확인 쿼리 (선택 사항)
// MATCH (n) RETURN labels(n), count(n);
