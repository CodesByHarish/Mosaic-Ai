export type SecurityDecision = "ALLOW" | "REVIEW" | "PROTECT";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "UNKNOWN";
export type ProcessingState = "IDLE" | "PROCESSING" | "COMPLETED" | "FAILED" | "UNAVAILABLE";
export type MemberRole = "ADMIN" | "SECURITY_ANALYST" | "EMPLOYEE";
export type ChannelType = "twin" | "mail" | "browse" | "meet";

export type RecipientType =
  | "EXTERNAL_VENDOR"
  | "CUSTOMER"
  | "INDIVIDUAL"
  | "ORGANIZATION"
  | "AI_SERVICE"
  | "PUBLIC_AUDIENCE"
  | "MEETING_AUDIENCE";

export interface MembershipSummary {
  organization_id: string;
  organization_name: string;
  role: MemberRole;
  status: "ACTIVE" | "SUSPENDED";
}

export interface UserMe {
  id: string;
  auth_user_id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  app_env: string;
  demo_mode: boolean;
  memberships: MembershipSummary[];
}

export interface Organization {
  id: string;
  name: string;
  industry?: string | null;
  company_size?: string | null;
  website?: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Recipient {
  id: string;
  organization_id: string;
  name: string;
  recipient_type: RecipientType;
  email?: string | null;
  domain?: string | null;
  description?: string | null;
  archived: boolean;
  created_at: string;
}

export interface EvidencePath {
  path_id: string;
  nodes: string[];
  edges: string[];
  description: string;
  source_channels: string[];
}

export interface SuggestedAction {
  action_type: "REDACT" | "REMOVE_RECIPIENT" | "REQUEST_APPROVAL" | "ARCHIVE_DRAFT";
  label: string;
  description: string;
}

export interface EvaluationRequest {
  channel: ChannelType;
  recipient_ids: string[];
  content_type: "text" | "document" | "email" | "screen_ocr";
  content: string;
  document_ids?: string[];
  purpose?: string | null;
  metadata?: Record<string, unknown>;
}

export interface EvaluationResponse {
  evaluation_id: string;
  decision: SecurityDecision;
  risk_level: RiskLevel;
  engine_mode: "mock" | "unavailable" | "production";
  affected_people: number;
  explanation: string;
  evidence_paths: EvidencePath[];
  suggested_actions: SuggestedAction[];
  safe_content?: string | null;
  requires_review: boolean;
  exposure_before?: number | null;
  exposure_after?: number | null;
}

export interface DashboardSummary {
  total_evaluations: number;
  confirmed_disclosures: number;
  prevented_disclosures: number;
  pending_security_reviews: number;
  active_recipients: number;
  connected_integrations: number;
  engine_mode: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  resource_type: string;
  resource_id?: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface ModuleStatusItem {
  module: string;
  display_name: string;
  status: string;
  implemented: boolean;
  owner: string;
  description: string;
}

export interface SecurityAlert {
  id: string;
  organization_id: string;
  user_id: string;
  evaluation_id?: string | null;
  event_type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "IN_REVIEW" | "RESOLVED" | "DISMISSED";
  created_at: string;
}

export interface Policy {
  id: string;
  organization_id: string;
  name: string;
  description?: string | null;
  policy_type: string;
  configuration: Record<string, unknown>;
  enabled: boolean;
  created_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
