from app.core.exceptions import ServiceUnavailableError


class OCRClient:
    """OCR processing interface using PaddleOCR/OpenCV (to be implemented by Member 4)."""

    def extract_text_from_frame(self, image_bytes: bytes) -> str:
        raise ServiceUnavailableError("OCR integration is not yet implemented.")
