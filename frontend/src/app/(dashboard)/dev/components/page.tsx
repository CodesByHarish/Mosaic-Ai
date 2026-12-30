"use client";

import { ShieldCheck } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  FileDropzone,
  FilePreview,
  IntegrationCard,
  ModuleStatusBadge,
  PageHeader,
  RiskIndicator,
  SectionHeader,
  SecurityDecisionCard,
  SecurityStatusBadge,
  StatCard,
} from "@/components/shared";
import type { EvaluationResponse } from "@/types/contracts";

const SAMPLE_EVAL: EvaluationResponse = {
  evaluation_id: "00000000-0000-0000-0000-000000000999",
  decision: "PROTECT",
  risk_level: "HIGH",
  engine_mode: "mock",
  affected_people: 1,
  explanation: "[MOCK ENGINE] Sample showcase of cumulative exposure detection.",
  evidence_paths: [
    {
      path_id: "showcase-1",
      nodes: ["Rahul Sharma", "Project NEBULA", "E101", "X789", "Diabetes"],
      edges: ["MANAGES", "HAS_ID", "MAPS_TO", "HAS_CONDITION"],
      description: "Illustrative path across 4 channels",
      source_channels: ["twin", "mail", "browse", "meet"],
    },
  ],
  suggested_actions: [],
  safe_content: "Employee [REDACTED_ID] belongs to Project NEBULA.",
  requires_review: true,
};

export default function ComponentShowcasePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Component Library Showcase"
        description="Development-only reference of shared Mosaic AI UI components."
        badge={<ModuleStatusBadge status="IDLE" />}
      />

      <section className="space-y-3">
        <SectionHeader title="Security Decision & Status Badges" />
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4">
          <SecurityStatusBadge decision="ALLOW" />
          <SecurityStatusBadge decision="REVIEW" />
          <SecurityStatusBadge decision="PROTECT" />
          <ModuleStatusBadge status="IDLE" />
          <ModuleStatusBadge status="PROCESSING" />
          <ModuleStatusBadge status="COMPLETED" />
          <ModuleStatusBadge status="FAILED" />
          <ModuleStatusBadge status="UNAVAILABLE" />
          <RiskIndicator level="LOW" />
          <RiskIndicator level="MEDIUM" />
          <RiskIndicator level="HIGH" />
          <RiskIndicator level="CRITICAL" />
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeader title="Stat Cards" />
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Allowed" value={42} tone="primary" icon={<ShieldCheck className="h-4 w-4" />} />
          <StatCard label="Under Review" value={4} tone="warning" />
          <StatCard label="Protected" value={9} tone="danger" />
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeader title="Security Decision Card & Evidence Path" />
        <SecurityDecisionCard
          evaluation={SAMPLE_EVAL}
          originalContent="Employee E101 belongs to Project NEBULA."
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <SectionHeader title="File Dropzone & Preview" />
          <FileDropzone disabled disabledReason="Showcase preview" />
          <FilePreview filename="project-allocation.csv" fileType="text/csv" fileSizeBytes={2048} />
        </div>
        <div className="space-y-3">
          <SectionHeader title="Integration & State Cards" />
          <IntegrationCard
            name="Gmail Protection"
            description="OAuth2 integration for Mosaic Mail"
            status="IN_DEVELOPMENT"
          />
          <EmptyState title="Empty State" description="Reusable empty state component." />
          <ErrorState message="Reusable error state component." />
        </div>
      </section>
    </div>
  );
}
