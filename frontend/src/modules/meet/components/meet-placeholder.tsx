"use client";

import { MonitorPlay } from "lucide-react";
import {
  EmptyState,
  ModuleStatusBadge,
  PageHeader,
  SectionHeader,
} from "@/components/shared";
import { useMeetStatus } from "../hooks/use-meet-status";

export function MeetPlaceholderView() {
  const statusQuery = useMeetStatus();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mosaic Meet"
        description="Real-time screen-sharing protection using screen capture and OCR (Owner: Member 4)."
        badge={<ModuleStatusBadge status="IN_DEVELOPMENT" />}
      />

      {statusQuery.data && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          {statusQuery.data.message}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Audience Selector &amp; Screen-Sharing Controls
          </h2>
          <p className="text-xs text-muted">
            Select a meeting audience before starting OCR-protected screen sharing.
          </p>
        </div>
        <button
          type="button"
          disabled
          title="Module in development: Screen capture and OCR pipeline will be implemented by Member 4."
          className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md border border-border bg-background px-4 py-2 text-xs text-muted opacity-60"
        >
          <MonitorPlay className="h-4 w-4" />
          Start Protected Screen Share (In Development)
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Original Preview Container" />
          <div className="flex h-48 items-center justify-center rounded-md border border-dashed border-border bg-background text-xs text-muted">
            Original screen capture feed (available after Member 4 implementation)
          </div>
        </div>
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Protected Preview Container" />
          <div className="flex h-48 items-center justify-center rounded-md border border-dashed border-emerald-500/30 bg-background text-xs text-muted">
            OCR-redacted preview stream (available after Member 4 implementation)
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Real-Time Alert Panel" />
          <EmptyState
            title="No active meeting alerts"
            description="Live OCR exposure alerts during screen shares will appear here."
          />
        </div>
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Meeting Session History" />
          <EmptyState
            title="No meeting sessions recorded"
            description="Completed screen-sharing protection sessions will be listed here."
          />
        </div>
      </div>
    </div>
  );
}
