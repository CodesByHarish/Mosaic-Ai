"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCard,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  PageHeader,
} from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type { PaginatedResponse, SecurityAlert } from "@/types/contracts";

export default function AlertsPage() {
  const queryClient = useQueryClient();
  const activeOrgId = useAppStore((s) => s.activeOrganizationId);

  const alertsQuery = useQuery({
    queryKey: ["alerts", activeOrgId],
    queryFn: () => apiRequest<PaginatedResponse<SecurityAlert>>("/alerts"),
    enabled: Boolean(activeOrgId),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<SecurityAlert>(`/alerts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "RESOLVED" }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Alerts"
        description="Review flagged evaluations and cumulative exposure warnings (Admin & Security Analyst)."
      />

      {alertsQuery.isLoading ? (
        <LoadingSkeleton className="h-40" />
      ) : alertsQuery.error ? (
        <ErrorState message={alertsQuery.error.message} />
      ) : (alertsQuery.data?.items.length || 0) === 0 ? (
        <EmptyState
          title="No security alerts"
          description="Flagged evaluations and policy violations will appear here for analyst review."
        />
      ) : (
        <div className="space-y-3">
          {alertsQuery.data?.items.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onResolve={(id) => resolveMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
