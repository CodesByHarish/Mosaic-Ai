from app.core.config import Settings
from app.core.exceptions import ServiceUnavailableError


class StorageClient:
    """Private document storage interface using Supabase Storage (to be expanded)."""

    def __init__(self, settings: Settings) -> None:
        self.bucket = settings.STORAGE_BUCKET
        self.configured = bool(settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY)

    def create_signed_upload_url(self, object_path: str) -> str:
        if not self.configured:
            raise ServiceUnavailableError("Supabase Storage is not configured.")
        raise ServiceUnavailableError("Storage signed URL upload is not yet implemented.")
