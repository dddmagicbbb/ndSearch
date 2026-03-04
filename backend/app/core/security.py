from passlib.context import CryptContext

# bcrypt 대신 pbkdf2_sha256 사용 (더 안정적)
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

class SecurityUtils:
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """비밀번호 검증"""
        return pwd_context.verify(plain_password, hashed_password)

    @staticmethod
    def get_password_hash(password: str) -> str:
        """비밀번호 해시"""
        return pwd_context.hash(password)

security_utils = SecurityUtils()
