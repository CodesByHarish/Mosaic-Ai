from sqlalchemy.orm import Session


class GraphRepository:
    """Repository layer for Mosaic Graph queries."""

    def __init__(self, db: Session) -> None:
        self.db = db
