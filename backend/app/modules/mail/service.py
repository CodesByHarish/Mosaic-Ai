from app.modules.mail.schemas import MailStatusResponse


class MailService:
    """Service layer for Mosaic Mail (Member 2)."""

    def get_status(self) -> MailStatusResponse:
        return MailStatusResponse()
