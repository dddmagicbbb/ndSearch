import io
from fastapi import UploadFile
import pypdf
from docx import Document
from pptx import Presentation
import openpyxl
from PIL import Image
import pytesseract

class OCRService:
    async def extract_text(self, file: UploadFile) -> str:
        """
        파일 형식에 따라 텍스트를 추출합니다.
        지원 형식: PDF, TXT, DOCX, PPTX, XLSX, Images (PNG, JPG)
        """
        content = ""
        filename = file.filename.lower()
        
        try:
            file_content = await file.read()
            file_stream = io.BytesIO(file_content)
            
            if filename.endswith('.pdf'):
                # PDF 텍스트 추출
                reader = pypdf.PdfReader(file_stream)
                for page in reader.pages:
                    content += page.extract_text() + "\n"
            
            elif filename.endswith('.txt'):
                # 텍스트 파일 읽기
                content = file_content.decode('utf-8')

            elif filename.endswith('.docx') or filename.endswith('.doc'):
                # Word 문서
                doc = Document(file_stream)
                for para in doc.paragraphs:
                    content += para.text + "\n"

            elif filename.endswith('.pptx') or filename.endswith('.ppt'):
                # PowerPoint 프레젠테이션
                prs = Presentation(file_stream)
                for slide in prs.slides:
                    for shape in slide.shapes:
                        if hasattr(shape, "text"):
                            content += shape.text + "\n"

            elif filename.endswith('.xlsx') or filename.endswith('.xls'):
                # Excel 스프레드시트
                wb = openpyxl.load_workbook(file_stream, data_only=True)
                for sheet in wb.sheetnames:
                    ws = wb[sheet]
                    for row in ws.iter_rows(values_only=True):
                        row_text = " ".join([str(cell) for cell in row if cell is not None])
                        content += row_text + "\n"

            elif filename.endswith(('.png', '.jpg', '.jpeg', '.tiff', '.bmp')):
                # 이미지 파일 (OCR)
                image = Image.open(file_stream)
                content = pytesseract.image_to_string(image, lang='kor+eng')

            else:
                # 기타 파일은 메타데이터만 반환
                content = f"지원되지 않는 형식이지만 등록합니다. 파일명: {file.filename}"

            # 파일 포인터 초기화 (필요 시)
            await file.seek(0)
            
            return content.strip()
            
        except Exception as e:
            print(f"Extraction error ({filename}): {e}")
            return f"텍스트 추출 중 오류 발생: {str(e)}"

ocr_service = OCRService()
