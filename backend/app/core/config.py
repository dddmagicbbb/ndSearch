from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "ND Search"
    
    # OpenSearch
    OPENSEARCH_URL: str = "http://localhost:9200"
    
    # Neo4j
    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "password123"
    
    # Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    
    # LibreTranslate
    TRANSLATE_URL: str = "http://localhost:5000"

    class Config:
        env_file = ".env"

settings = Settings()
