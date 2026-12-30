"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  CheckCircle2,
  Plug,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import {
  ActivityTimeline,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  ModuleStatusBadge,
  PageHeader,
  SectionHeader,
  StatCard,
} from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type {
  ActivityItem,
  DashboardSummary,
  ModuleStatusItem,
} from "@/types/contracts";

export default function DashboardOverviewPage() {
  const activeOrgId = useAppStore((s) => s.activeOrganizationId);

  const summaryQuery = useQuery({
    queryKey: ["dashboard-summary", activeOrgId],
    queryFn: () => apiRequest<DashboardSummary>("/dashboard/summary"),
    enabled: Boolean(activeOrgId),
  });

  const activityQuery = useQuery({
    queryKey: ["dashboard-activity", activeOrgId],
    queryFn: () => apiRequest<ActivityItem[]>("/dashboard/activity"),
    enabled: Boolean(activeOrgId),
  });

  const modulesQuery = useQuery({
    queryKey: ["dashboard-modules", activeOrgId],
    queryFn: () => apiRequest<ModuleStatusItem[]>("/dashboard/module-status"),
    enabled: Boolean(activeOrgId),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Overview"
        description="Real-time organization metrics from the shared Mosaic AI foundation."
        badge={
          summaryQuery.data ? (
            <span className="rounded border border-border bg-card px-2 py-0.5 font-mono text-xs text-muted">
              engine: {summaryQuery.data.engine_mode}
            </span>
          ) : null
        }
      />

      {summaryQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <LoadingSkeleton key={idx} className="h-28" />
          ))}
        </div>
      ) : summaryQuery.error ? (
        <ErrorState
          message={summaryQuery.error.message}
          onRetry={() => void summaryQuery.refetch()}
        />
      ) : summaryQuery.data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total Evaluations"
            value={summaryQuery.data.total_evaluations}
            icon={<Activity className="h-4 w-4" />}
          />
          <StatCard
            label="Confirmed Disclosures"
            value={summaryQuery.data.confirmed_disclosures}
            icon={<CheckCircle2 className="h-4 w-4" />}
            tone="primary"
          />
          <StatCard
            label="Prevented Disclosures"
            value={summaryQuery.data.prevented_disclosures}
            icon={<ShieldCheck className="h-4 w-4" />}
            tone="danger"
          />
          <StatCard
            label="Pending Security Reviews"
            value={summaryQuery.data.pending_security_reviews}
            icon={<ShieldAlert className="h-4 w-4" />}
            tone="warning"
          />
          <StatCard
            label="Active Recipients"
            value={summaryQuery.data.active_recipients}
            icon={<Users className="h-4 w-4" />}
          />
          <StatCard
            label="Connected Integrations"
            value={summaryQuery.data.connected_integrations}
            icon={<Plug className="h-4 w-4" />}
          />
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <SectionHeader
            title="Module Connection Status"
            description="Individual modules are developed independently inside their dedicated namespaces."
          />
          {modulesQuery.data ? (
            <div className="divide-y divide-border">
              {modulesQuery.data.map((mod) => (
                <div
                  key={mod.module}
                  className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <Link
                      href={`/${mod.module}`}
                      className="text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {mod.display_name}
                    </Link>
                    <p className="text-xs text-muted">
                      {mod.description} • Owner: {mod.owner}
                    </p>
                  </div>
                  <ModuleStatusBadge
                    status={mod.implemented ? "COMPLETED" : "IN_DEVELOPMENT"}
                  />
                </div>
              ))}
            </div>
          ) : (
            <LoadingSkeleton className="h-40" />
          )}
        </div>

        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <SectionHeader
            title="Recent Audit Activity"
            description="Sanitized organization events"
          />
          {activityQuery.data ? (
            activityQuery.data.length > 0 ? (
              <ActivityTimeline items={activityQuery.data} />
            ) : (
              <EmptyState
                title="No activity recorded"
                description="Evaluations, recipient updates, and policy changes will appear here."
              />
            )
          ) : (
            <LoadingSkeleton className="h-40" />
          )}
        </div>
      </div>
    </div>
  );
}
