"use client";

import { Network } from "lucide-react";
import {
  EmptyState,
  FilterDropdown,
  ModuleStatusBadge,
  PageHeader,
  SectionHeader,
} from "@/components/shared";
import { useGraphStatus } from "../hooks/use-graph-status";

export function GraphPlaceholderView() {
  const statusQuery = useGraphStatus();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mosaic Graph"
        description="Centralized relationship visualization and cybersecurity dashboard (Owner: All Members)."
        badge={<ModuleStatusBadge status="IN_DEVELOPMENT" />}
      />

      {statusQuery.data && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
          {statusQuery.data.message}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <FilterDropdown
          label="Recipient filter"
          value="all"
          onChange={() => {}}
          options={[{ label: "All Recipients (In Development)", value: "all" }]}
        />
        <FilterDropdown
          label="Relationship filter"
          value="all"
          onChange={() => {}}
          options={[{ label: "All Relationships (In Development)", value: "all" }]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex h-80 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-6 text-center lg:col-span-2">
          <Network className="h-10 w-10 text-primary" />
          <h3 className="mt-3 text-sm font-semibold text-foreground">
            Knowledge Graph Visualization Container (React Flow)
          </h3>
          <p className="mt-1 max-w-md text-xs text-muted">
            Interactive multi-hop entity and recipient exposure graph will be rendered here once
            Member 1&apos;s graph engine and channel modules are connected.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-3 rounded-lg border border-border bg-card p-5">
            <SectionHeader title="Evidence Details Panel" />
            <EmptyState
              title="No node selected"
              description="Select a node or inference edge to inspect provenance."
            />
          </div>
          <div className="space-y-2 rounded-lg border border-border bg-card p-5">
            <SectionHeader title="Graph Legend" />
            <div className="space-y-1.5 text-xs text-muted">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span>Public / Low-Risk Entity</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span>Internal Identifier / Bridge</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span>Sensitive / Restricted Attribute</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
