from abc import ABC, abstractmethod
from typing import List, Dict, Any

class BaseExtractor(ABC):
    @abstractmethod
    async def extract(self) -> List[Dict[Any, Any]]:
        """소스 시스템에서 데이터를 추출합니다."""
        pass

class BaseTransformer(ABC):
    @abstractmethod
    async def transform(self, data: List[Dict[Any, Any]]) -> List[Dict[Any, Any]]:
        """추출된 데이터를 검색 엔진/그래프 DB 형식에 맞게 변환합니다."""
        pass

class BaseLoader(ABC):
    @abstractmethod
    async def load(self, data: List[Dict[Any, Any]]) -> bool:
        """변환된 데이터를 대상 저장소(OpenSearch/Neo4j)에 적재합니다."""
        pass

class ETLPipeline:
    def __init__(self, extractor: BaseExtractor, transformer: BaseTransformer, loader: BaseLoader):
        self.extractor = extractor
        self.transformer = transformer
        self.loader = loader

    async def run(self):
        print(f"Starting ETL pipeline: {self.__class__.__name__}")
        raw_data = await self.extractor.extract()
        transformed_data = await self.transformer.transform(raw_data)
        success = await self.loader.load(transformed_data)
        print(f"ETL pipeline finished. Success: {success}")
        return success
