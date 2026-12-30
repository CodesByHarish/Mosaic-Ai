from sqlalchemy.orm import Session


class BrowseRepository:
    """Repository layer for Mosaic Browse connected devices and browser events."""

    def __init__(self, db: Session) -> None:
        self.db = db
