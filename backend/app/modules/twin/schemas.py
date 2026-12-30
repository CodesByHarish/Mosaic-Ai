from pydantic import BaseModel


class TwinStatusResponse(BaseModel):
    module: str = "twin"
    display_name: str = "Mosaic Twin"
    status: str = "IN_DEVELOPMENT"
    implemented: bool = False
    owner: str = "Member 1"
    message: str = "Module in development. Public organizational intelligence will be implemented here."
