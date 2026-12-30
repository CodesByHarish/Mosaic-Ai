"use client";

import { useQuery } from "@tanstack/react-query";
import { DataTable, ErrorState, LoadingSkeleton, PageHeader } from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type { PaginatedResponse } from "@/types/contracts";

interface AuditRow {
  id: string;
  action: string;
  resource_type: string;
  resource_id?: string | null;
  sanitized_metadata: Record<string, unknown>;
  created_at: string;
}

export default function AuditLogsPage() {
  const activeOrgId = useAppStore((s) => s.activeOrganizationId);

  const logsQuery = useQuery({
    queryKey: ["audit-logs", activeOrgId],
    queryFn: () => apiRequest<PaginatedResponse<AuditRow>>("/audit-logs"),
    enabled: Boolean(activeOrgId),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Sanitized security and administrative event trail. Raw confidential payloads are never logged."
      />

      {logsQuery.isLoading ? (
        <LoadingSkeleton className="h-48" />
      ) : logsQuery.error ? (
        <ErrorState message={logsQuery.error.message} />
      ) : (
        <DataTable
          data={logsQuery.data?.items || []}
          keyExtractor={(l) => l.id}
          columns={[
            {
              key: "action",
              header: "Action",
              render: (l) => <span className="font-mono text-xs">{l.action}</span>,
            },
            { key: "resource", header: "Resource", render: (l) => l.resource_type },
            {
              key: "meta",
              header: "Metadata",
              render: (l) => (
                <span className="font-mono text-xs text-muted">
                  {JSON.stringify(l.sanitized_metadata)}
                </span>
              ),
            },
            {
              key: "time",
              header: "Timestamp",
              render: (l) => (
                <span className="text-xs text-muted">
                  {new Date(l.created_at).toLocaleString()}
                </span>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
