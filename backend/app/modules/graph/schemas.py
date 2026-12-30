from pydantic import BaseModel


class GraphStatusResponse(BaseModel):
    module: str = "graph"
    display_name: str = "Mosaic Graph"
    status: str = "IN_DEVELOPMENT"
    implemented: bool = False
    owner: str = "All Members"
    message: str = "Module in development. Centralized knowledge graph visualization will be implemented here."
