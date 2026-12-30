"use client";

import { Chrome } from "lucide-react";
import {
  EmptyState,
  IntegrationCard,
  ModuleStatusBadge,
  PageHeader,
  SectionHeader,
} from "@/components/shared";
import { useBrowseStatus } from "../hooks/use-browse-status";

export function BrowsePlaceholderView() {
  const statusQuery = useBrowseStatus();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mosaic Browse"
        description="Chrome extension for browser-based information protection (Owner: Member 3)."
        badge={<ModuleStatusBadge status="IN_DEVELOPMENT" />}
      />

      {statusQuery.data && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          {statusQuery.data.message}
        </div>
      )}

      <IntegrationCard
        name="Mosaic AI Chrome Extension (Manifest V3)"
        description="Build the extension in /extension and load unpacked via chrome://extensions in Developer Mode."
        status="IN_DEVELOPMENT"
        icon={<Chrome className="h-5 w-5 text-primary" />}
        action={
          <span className="rounded border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-muted">
            extension/dist
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Connected Browser Devices" />
          <EmptyState
            title="No connected browsers"
            description="Registered browser extension instances will appear here."
          />
        </div>
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Protected Applications" />
          <EmptyState
            title="No applications configured"
            description="Opt-in web workspaces protected by Mosaic Browse will be listed here."
          />
        </div>
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Recent Browser Events" />
          <EmptyState
            title="No browser events"
            description="Evaluated form submissions and AI prompt checks will appear here."
          />
        </div>
      </div>
    </div>
  );
}
