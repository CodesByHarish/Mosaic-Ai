"use client";

import { Building2, Wifi, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import type { MemberRole, MembershipSummary } from "@/types/contracts";

export function UserAvatar({
  name,
  email,
}: {
  name: string;
  email?: string;
}) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      title={email || name}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-xs font-semibold text-emerald-400"
    >
      {initials || "MA"}
    </div>
  );
}

export function OrganizationSelector({
  memberships,
  activeOrganizationId,
  onChange,
}: {
  memberships: MembershipSummary[];
  activeOrganizationId: string | null;
  onChange: (orgId: string) => void;
}) {
  if (memberships.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted">
        <Building2 className="h-3.5 w-3.5" />
        <span>No organization</span>
      </div>
    );
  }

  return (
    <select
      aria-label="Select Organization"
      value={activeOrganizationId || memberships[0].organization_id}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
    >
      {memberships.map((m) => (
        <option key={m.organization_id} value={m.organization_id}>
          {m.organization_name} ({m.role})
        </option>
      ))}
    </select>
  );
}

export function ConnectionStatus({
  online,
  engineMode,
}: {
  online: boolean;
  engineMode?: string;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        online
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-red-500/30 bg-red-500/10 text-red-400"
      }`}
    >
      {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
      <span>{online ? `API Online${engineMode ? ` (${engineMode})` : ""}` : "API Offline"}</span>
    </div>
  );
}

export function PermissionGuard({
  userRole,
  allowedRoles,
  children,
  fallback = null,
}: {
  userRole?: MemberRole;
  allowedRoles: MemberRole[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  if (!userRole || !allowedRoles.includes(userRole)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}
