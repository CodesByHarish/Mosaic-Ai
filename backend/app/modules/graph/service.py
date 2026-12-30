from app.modules.graph.schemas import GraphStatusResponse


class GraphService:
    """Service layer for Mosaic Graph (All Members)."""

    def get_status(self) -> GraphStatusResponse:
        return GraphStatusResponse()
