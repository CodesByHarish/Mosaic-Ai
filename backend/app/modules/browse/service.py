from app.modules.browse.schemas import BrowseStatusResponse


class BrowseService:
    """Service layer for Mosaic Browse (Member 3)."""

    def get_status(self) -> BrowseStatusResponse:
        return BrowseStatusResponse()
