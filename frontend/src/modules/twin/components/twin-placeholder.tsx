"use client";

import { Globe } from "lucide-react";
import {
  EmptyState,
  FileDropzone,
  ModuleStatusBadge,
  PageHeader,
  SectionHeader,
} from "@/components/shared";
import { useTwinStatus } from "../hooks/use-twin-status";

export function TwinPlaceholderView() {
  const statusQuery = useTwinStatus();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mosaic Twin"
        description="Public organizational information intelligence (Owner: Member 1)."
        badge={<ModuleStatusBadge status="IN_DEVELOPMENT" />}
      />

      {statusQuery.data && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          {statusQuery.data.message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <SectionHeader
            title="Public Information Overview & Website Analysis"
            description="Index public company websites and press releases to baseline external exposure."
          />
          <div className="flex gap-2">
            <input
              disabled
              placeholder="https://novatech.example.com"
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-muted opacity-60"
            />
            <button
              type="button"
              disabled
              title="Module in development: Website crawling will be implemented by Member 1."
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs text-muted opacity-60"
            >
              <Globe className="h-4 w-4" />
              Analyze Site
            </button>
          </div>
          <p className="text-[11px] text-muted">
            Action disabled: Website ingestion pipeline is scheduled for Member 1 implementation.
          </p>
        </div>

        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <SectionHeader
            title="Public Document Upload"
            description="Upload public brochures, PDFs, or leadership directories."
          />
          <FileDropzone
            disabled
            disabledReason="Module in development: Document parsing will be connected by Member 1."
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Extracted Relationships" />
          <EmptyState
            title="No public relationships extracted yet"
            description="Entities and relationships discovered from public surfaces will appear here."
          />
        </div>
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Source History" />
          <EmptyState
            title="No public sources indexed"
            description="Analyzed URLs and public documents will be tracked in this log."
          />
        </div>
      </div>
    </div>
  );
}
