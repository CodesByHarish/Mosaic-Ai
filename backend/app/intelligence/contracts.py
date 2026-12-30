import uuid
from abc import ABC, abstractmethod
from typing import Any, Literal

from pydantic import BaseModel, Field

ChannelLiteral = Literal["twin", "mail", "browse", "meet"]
DecisionLiteral = Literal["ALLOW", "REVIEW", "PROTECT"]
RiskLevelLiteral = Literal["LOW", "MEDIUM", "HIGH", "CRITICAL", "UNKNOWN"]
EngineModeLiteral = Literal["mock", "unavailable", "production"]


class EvidencePath(BaseModel):
    path_id: str
    nodes: list[str]
    edges: list[str]
    description: str
    source_channels: list[str] = Field(default_factory=list)


class SuggestedAction(BaseModel):
    action_type: Literal["REDACT", "REMOVE_RECIPIENT", "REQUEST_APPROVAL", "ARCHIVE_DRAFT"]
    label: str
    description: str


class EvaluationRequest(BaseModel):
    channel: ChannelLiteral
    recipient_ids: list[uuid.UUID] = Field(default_factory=list)
    content_type: Literal["text", "document", "email", "screen_ocr"] = "text"
    content: str = Field(default="", max_length=200_000)
    document_ids: list[uuid.UUID] = Field(default_factory=list)
    purpose: str | None = Field(default=None, max_length=500)
    metadata: dict[str, Any] = Field(default_factory=dict)


class EvaluationResponse(BaseModel):
    evaluation_id: uuid.UUID
    decision: DecisionLiteral
    risk_level: RiskLevelLiteral
    engine_mode: EngineModeLiteral
    affected_people: int = 0
    explanation: str
    evidence_paths: list[EvidencePath] = Field(default_factory=list)
    suggested_actions: list[SuggestedAction] = Field(default_factory=list)
    safe_content: str | None = None
    requires_review: bool = False
    exposure_before: float | None = None
    exposure_after: float | None = None


class ExtractionRequest(BaseModel):
    channel: ChannelLiteral
    content: str = Field(min_length=1, max_length=200_000)
    source_reference: str | None = None


class ExtractedEntity(BaseModel):
    entity_type: str
    display_label: str
    normalized_identifier: str
    confidence: float = Field(ge=0.0, le=1.0)


class ExtractionResponse(BaseModel):
    engine_mode: EngineModeLiteral
    entities: list[ExtractedEntity] = Field(default_factory=list)
    message: str


class RedactionRequest(BaseModel):
    content: str = Field(min_length=1, max_length=200_000)
    terms_to_redact: list[str] = Field(default_factory=list)


class RedactionResponse(BaseModel):
    engine_mode: EngineModeLiteral
    safe_content: str | None = None
    redacted_count: int = 0
    message: str


class EntityExtractionService(ABC):
    @abstractmethod
    def extract(self, request: ExtractionRequest) -> ExtractionResponse: ...


class KnowledgeGraphService(ABC):
    @abstractmethod
    def get_organization_graph(self, organization_id: uuid.UUID) -> dict[str, Any]: ...


class InferenceService(ABC):
    @abstractmethod
    def infer_paths(
        self, organization_id: uuid.UUID, recipient_ids: list[uuid.UUID], entities: list[str]
    ) -> list[EvidencePath]: ...


class ExposureScoringService(ABC):
    @abstractmethod
    def score(self, paths: list[EvidencePath]) -> tuple[float, float]: ...


class DecisionService(ABC):
    @abstractmethod
    def evaluate(
        self, organization_id: uuid.UUID, requested_by: uuid.UUID, request: EvaluationRequest
    ) -> EvaluationResponse: ...


class RedactionService(ABC):
    @abstractmethod
    def redact(self, request: RedactionRequest) -> RedactionResponse: ...


class DisclosureService(ABC):
    @abstractmethod
    def record_confirmed_disclosure(
        self,
        organization_id: uuid.UUID,
        sender_id: uuid.UUID,
        evaluation_id: uuid.UUID,
        recipient_ids: list[uuid.UUID],
        content_hash: str,
        idempotency_key: str | None,
    ) -> uuid.UUID: ...
