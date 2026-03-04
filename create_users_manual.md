# Neo4j Browser에서 실행할 사용자 생성 Cypher 쿼리

## 관리자 계정 생성 (admin / admin123)
```cypher
MERGE (u:User {user_id: 'admin'})
SET u.password = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY0pVKy/K3aD.hC',
    u.name = 'Admin',
    u.role = 'ADMIN',
    u.created_at = datetime()
RETURN u
```

## 일반 사용자 계정 생성 (user / user123)
```cypher
MERGE (u:User {user_id: 'user'})
SET u.password = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY0pVKy/K3aD.hC',
    u.name = 'User',
    u.role = 'USER',
    u.created_at = datetime()
RETURN u
```

**주의**: 위의 해시된 비밀번호는 임시로 생성한 값입니다. 실제 로그인이 안 될 수 있으니, Python으로 직접 해시를 생성합니다.

## Python으로 bcrypt 해시 생성 (로컬에서 실행)
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# admin123 해시
admin_hash = pwd_context.hash("admin123")
print(f"admin: {admin_hash}")

# user123 해시
user_hash = pwd_context.hash("user123")
print(f"user: {user_hash}")
```

실행 후 나온 해시 값을 위 Cypher 쿼리의 `u.password`에 복사하여 사용하세요.
