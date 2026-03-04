from neo4j import GraphDatabase
from app.core.config import settings
from datetime import datetime

class GraphService:
    def __init__(self):
        self.driver = GraphDatabase.driver(
            settings.NEO4J_URI, 
            auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
        )

    def close(self):
        self.driver.close()

    def create_user(self, user_id, password, name, role, language="ko"):
        """
        사용자 노드 생성
        """
        query = """
        MERGE (u:User {user_id: $user_id})
        SET u.password = $password,
            u.name = $name,
            u.role = $role,
            u.language = $language,
            u.created_at = datetime()
        RETURN u
        """
        with self.driver.session() as session:
            result = session.run(query, user_id=user_id, password=password, name=name, role=role, language=language)
            record = result.single()
            return record.data() if record else None

    def get_user(self, user_id):
        """
        사용자 정보 조회
        """
        query = """
        MATCH (u:User {user_id: $user_id})
        RETURN u
        """
        with self.driver.session() as session:
            result = session.run(query, user_id=user_id)
            record = result.single()
            return record.data() if record else None

    async def generate_next_doc_id(self):
        """
        오늘 날짜 기반의 차기 문서 번호 생성 (D-YYMMDDxxxx)
        """
        prefix = f"D-{datetime.now().strftime('%y%m%d')}"
        query = """
        MATCH (d:DocumentMaster)
        WHERE d.doc_id STARTS WITH $prefix
        RETURN d.doc_id as doc_id
        ORDER BY d.doc_id DESC
        LIMIT 1
        """
        with self.driver.session() as session:
            result = session.run(query, prefix=prefix)
            record = result.single()
            if record:
                last_id = record['doc_id']
                # D-2602130001 -> 0001 추출
                last_seq = int(last_id[-4:])
                new_seq = str(last_seq + 1).zfill(4)
                return f"{prefix}{new_seq}"
            else:
                return f"{prefix}0001"

    async def create_document_master(self, title: str, creator: str, type_id: str):
        """
        문서 마스터 노드 생성 (기본 정보)
        """
        doc_id = await self.generate_next_doc_id()
        query = """
        CREATE (d:DocumentMaster {
            doc_id: $doc_id,
            title: $title,
            creator: $creator,
            type_id: $type_id,
            created_at: datetime()
        })
        RETURN d
        """
        with self.driver.session() as session:
            result = session.run(query, doc_id=doc_id, title=title, creator=creator, type_id=type_id)
            record = result.single()
            return record.data() if record else None

    async def add_attachments(self, version_node_id: str, attachments: list):
        """
        문서 버전에 첨부파일 노드 추가
        attachments: [{
            'original_name': str,  # 원본 파일명
            'stored_name': str,    # 저장된 파일명 (유니크 숫자)
            'path': str,           # 전체 경로
            'size': int,           # 파일 크기
            'extension': str       # 확장자
        }, ...]
        """
        query = """
        MATCH (v:DocumentVersion) WHERE elementId(v) = $version_node_id
        UNWIND $attachments as attach
        CREATE (a:Attachment {
            original_name: attach.original_name,
            stored_name: attach.stored_name,
            path: attach.path, 
            size: attach.size,
            extension: attach.extension,
            uploaded_at: datetime()
        })
        CREATE (v)-[:HAS_ATTACHMENT]->(a)
        RETURN count(a) as count
        """
        with self.driver.session() as session:
            result = session.run(query, version_node_id=version_node_id, attachments=attachments)
            record = result.single()
            return record.data() if record else None

    async def add_document_version(self, doc_id: str, version: str, status: str, remarks: str = ""):
        query = """
        MATCH (m:DocumentMaster {doc_id: $doc_id})
        CREATE (v:DocumentVersion {
            version: $version,
            status: $status,
            remarks: $remarks,
            uploaded_at: datetime()
        })
        CREATE (m)-[:HAS_VERSION]->(v)
        RETURN elementId(v) as v_id, v
        """
        with self.driver.session() as session:
            result = session.run(query, 
                               doc_id=doc_id, 
                               version=version, 
                               status=status,
                               remarks=remarks)
            record = result.single()
            return record if record else None

    async def get_all_documents(self):
        """
        모든 문서 목록과 최신 버전 정보 조회
        """
        query = """
        MATCH (m:DocumentMaster)
        OPTIONAL MATCH (m)-[:HAS_VERSION]->(v:DocumentVersion)
        WITH m, v ORDER BY v.uploaded_at DESC
        WITH m, collect(v)[0] as latest_version
        RETURN m.doc_id as doc_id, m.title as title, m.creator as creator, m.created_at as created_at,
               latest_version.version as version, latest_version.status as status
        ORDER BY m.created_at DESC
        """
        with self.driver.session() as session:
            result = session.run(query)
            return [record.data() for record in result]

    async def update_version_status(self, doc_id: str, version: str, status: str):
        """
        특정 버전의 상태 및 비고 업데이트
        """
        query = """
        MATCH (m:DocumentMaster {doc_id: $doc_id})-[:HAS_VERSION]->(v:DocumentVersion {version: $version})
        SET v.status = $status
        RETURN v
        """
        with self.driver.session() as session:
            result = session.run(query, doc_id=doc_id, version=version, status=status)
            record = result.single()
            return record.data() if record else None

    async def get_document_detail(self, doc_id: str):
        """
        문서 상세 정보 및 버전 이력 조회
        """
        query = """
        MATCH (m:DocumentMaster {doc_id: $doc_id})
        OPTIONAL MATCH (m)-[:HAS_VERSION]->(v:DocumentVersion)
        OPTIONAL MATCH (v)-[:HAS_ATTACHMENT]->(a:Attachment)
        WITH m, v, a ORDER BY v.uploaded_at DESC, a.uploaded_at ASC
        WITH m, v, collect(a {.*}) as attachments
        ORDER BY v.uploaded_at DESC
        WITH m, collect(v {.*, attachments: attachments}) as versions_raw
        RETURN m {.*, 
            versions: [v in versions_raw WHERE v.version IS NOT NULL]
        } as document
        """
        with self.driver.session() as session:
            result = session.run(query, doc_id=doc_id)
            record = result.single()
            return record['document'] if record else None

    async def create_document_node(self, filename: str, path: str, file_type: str):
        """
        파일 업로드 시 Neo4j에 Document 노드 생성
        """
        query = """
        MERGE (d:Document {filename: $filename})
        SET d.path = $path,
            d.file_type = $file_type,
            d.uploaded_at = $uploaded_at,
            d.source = 'LocalUpload'
        RETURN d
        """
        
        with self.driver.session() as session:
            result = session.run(query, 
                               filename=filename, 
                               path=path, 
                               file_type=file_type,
                               uploaded_at=datetime.now().isoformat())
            return result.single()

    async def create_keyword_relationships(self, filename: str, keywords: list):
        """
        문서와 키워드 간의 관계 생성 (예: DOCUMENT -[HAS_KEYWORD]-> KEYWORD)
        """
        query = """
        MATCH (d:Document {filename: $filename})
        UNWIND $keywords AS kw
        MERGE (k:Keyword {name: kw})
        MERGE (d)-[:HAS_KEYWORD]->(k)
        """
        with self.driver.session() as session:
            session.run(query, filename=filename, keywords=keywords)

graph_service = GraphService()
