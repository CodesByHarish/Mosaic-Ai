from pydantic import BaseModel


class MailStatusResponse(BaseModel):
    module: str = "mail"
    display_name: str = "Mosaic Mail"
    status: str = "IN_DEVELOPMENT"
    implemented: bool = False
    owner: str = "Member 2"
    message: str = "Module in development. Gmail and document protection will be implemented here."
