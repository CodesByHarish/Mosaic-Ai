from pydantic import BaseModel


class BrowseStatusResponse(BaseModel):
    module: str = "browse"
    display_name: str = "Mosaic Browse"
    status: str = "IN_DEVELOPMENT"
    implemented: bool = False
    owner: str = "Member 3"
    message: str = "Module in development. Chrome extension browser protection will be implemented here."
