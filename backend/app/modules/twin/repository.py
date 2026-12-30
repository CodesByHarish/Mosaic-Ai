from sqlalchemy.orm import Session


class TwinRepository:
    """Repository layer for Mosaic Twin public sources and extracted entities."""

    def __init__(self, db: Session) -> None:
        self.db = db
