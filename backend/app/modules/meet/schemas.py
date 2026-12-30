from pydantic import BaseModel


class MeetStatusResponse(BaseModel):
    module: str = "meet"
    display_name: str = "Mosaic Meet"
    status: str = "IN_DEVELOPMENT"
    implemented: bool = False
    owner: str = "Member 4"
    message: str = "Module in development. Screen-sharing OCR protection will be implemented here."
