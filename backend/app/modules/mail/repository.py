from sqlalchemy.orm import Session


class MailRepository:
    """Repository layer for Mosaic Mail drafts and Gmail integration metadata."""

    def __init__(self, db: Session) -> None:
        self.db = db
