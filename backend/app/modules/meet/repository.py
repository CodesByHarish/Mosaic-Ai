from sqlalchemy.orm import Session


class MeetRepository:
    """Repository layer for Mosaic Meet sessions and OCR alerts."""

    def __init__(self, db: Session) -> None:
        self.db = db
