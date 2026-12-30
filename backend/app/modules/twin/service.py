from app.modules.twin.schemas import TwinStatusResponse


class TwinService:
    """Service layer for Mosaic Twin (Member 1)."""

    def get_status(self) -> TwinStatusResponse:
        return TwinStatusResponse()
