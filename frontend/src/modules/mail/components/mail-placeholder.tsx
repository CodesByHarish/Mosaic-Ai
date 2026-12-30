"use client";

import { Mail } from "lucide-react";
import {
  EmptyState,
  FileDropzone,
  IntegrationCard,
  ModuleStatusBadge,
  PageHeader,
  SectionHeader,
} from "@/components/shared";
import { useMailStatus } from "../hooks/use-mail-status";

export function MailPlaceholderView() {
  const statusQuery = useMailStatus();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mosaic Mail"
        description="Email and document protection using Gmail integration (Owner: Member 2)."
        badge={<ModuleStatusBadge status="IN_DEVELOPMENT" />}
      />

      {statusQuery.data && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          {statusQuery.data.message}
        </div>
      )}

      <IntegrationCard
        name="Gmail Workspace Connection"
        description="Connect Google OAuth2 to evaluate outbound email drafts and attachments before sending."
        status="IN_DEVELOPMENT"
        icon={<Mail className="h-5 w-5 text-primary" />}
        action={
          <button
            type="button"
            disabled
            title="Module in development: Gmail OAuth flow will be implemented by Member 2."
            className="cursor-not-allowed rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted opacity-60"
          >
            Connect Gmail (In Development)
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <SectionHeader
            title="Compose Email & Attachment Area"
            description="Drafts are evaluated without adding unconfirmed content to recipient history."
          />
          <textarea
            disabled
            rows={5}
            placeholder="Email draft editor will be enabled when Mosaic Mail is implemented..."
            className="w-full rounded-md border border-border bg-background p-3 text-sm text-muted opacity-60"
          />
          <FileDropzone
            disabled
            disabledReason="Module in development: Attachment inspection will be enabled by Member 2."
          />
        </div>

        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Recipient Selection & Security Analysis" />
          <EmptyState
            title="Analysis awaiting module"
            description="Recipient selection and pre-send evaluation results will appear here."
          />
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-card p-5">
        <SectionHeader title="Delivery History" />
        <EmptyState
          title="No confirmed email deliveries"
          description="Only confirmed outbound emails are recorded in disclosure history."
        />
      </div>
    </div>
  );
}
