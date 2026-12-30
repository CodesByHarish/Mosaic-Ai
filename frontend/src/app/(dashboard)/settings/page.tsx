"use client";

import { useQuery } from "@tanstack/react-query";
import { PageHeader, SectionHeader } from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type { Organization, Policy, UserMe } from "@/types/contracts";

export default function SettingsPage() {
  const { theme, setTheme, activeOrganizationId } = useAppStore();

  const meQuery = useQuery({
    queryKey: ["auth-me"],
    queryFn: () => apiRequest<UserMe>("/auth/me"),
  });

  const orgQuery = useQuery({
    queryKey: ["org-detail", activeOrganizationId],
    queryFn: () => apiRequest<Organization>(`/organizations/${activeOrganizationId}`),
    enabled: Boolean(activeOrganizationId),
  });

  const policiesQuery = useQuery({
    queryKey: ["policies", activeOrganizationId],
    queryFn: () => apiRequest<Policy[]>("/policies"),
    enabled: Boolean(activeOrganizationId),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage personal profile, theme preferences, organization details, and security policies."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Personal Profile" />
          <div className="text-sm space-y-1">
            <p>
              <span className="text-muted">Name: </span>
              <span className="font-medium text-foreground">{meQuery.data?.full_name || "—"}</span>
            </p>
            <p>
              <span className="text-muted">Email: </span>
              <span className="font-medium text-foreground">{meQuery.data?.email || "—"}</span>
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Theme Preferences" />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`rounded-md border px-4 py-2 text-xs font-medium ${
                theme === "dark"
                  ? "border-primary bg-primary/15 text-emerald-400"
                  : "border-border bg-background text-muted"
              }`}
            >
              Dark Theme (Default)
            </button>
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`rounded-md border px-4 py-2 text-xs font-medium ${
                theme === "light"
                  ? "border-primary bg-primary/15 text-emerald-600"
                  : "border-border bg-background text-muted"
              }`}
            >
              Light Theme
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Organization Information" />
          <div className="text-sm space-y-1">
            <p>
              <span className="text-muted">Organization: </span>
              <span className="font-medium text-foreground">{orgQuery.data?.name || "—"}</span>
            </p>
            <p>
              <span className="text-muted">Industry: </span>
              <span className="text-foreground">{orgQuery.data?.industry || "—"}</span>
            </p>
            <p>
              <span className="text-muted">Timezone: </span>
              <span className="text-foreground">{orgQuery.data?.timezone || "UTC"}</span>
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <SectionHeader title="Active Security Policies" />
          {policiesQuery.data && policiesQuery.data.length > 0 ? (
            <ul className="space-y-2 text-xs">
              {policiesQuery.data.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded border border-border bg-background px-3 py-2"
                >
                  <div>
                    <p className="font-medium text-foreground">{p.name}</p>
                    <p className="text-muted">{p.policy_type}</p>
                  </div>
                  <span className="text-emerald-400">{p.enabled ? "Enabled" : "Disabled"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">No custom policies configured.</p>
          )}
        </div>
      </div>
    </div>
  );
}
