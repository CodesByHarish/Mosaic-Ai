"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, UserPlus } from "lucide-react";
import { useState } from "react";
import { DataTable, ErrorState, LoadingSkeleton, PageHeader } from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type { MemberRole } from "@/types/contracts";

interface MemberRow {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  role: MemberRole;
  status: string;
  joined_at: string;
}

interface InvitationResult {
  id: string;
  email: string;
  role: MemberRole;
  invitation_token?: string;
  invitation_url?: string;
}

export default function TeamPage() {
  const queryClient = useQueryClient();
  const activeOrgId = useAppStore((s) => s.activeOrganizationId);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<MemberRole>("EMPLOYEE");
  const [createdInvite, setCreatedInvite] = useState<InvitationResult | null>(null);

  const membersQuery = useQuery({
    queryKey: ["org-members", activeOrgId],
    queryFn: () => apiRequest<MemberRow[]>(`/organizations/${activeOrgId}/members`),
    enabled: Boolean(activeOrgId),
  });

  const inviteMutation = useMutation({
    mutationFn: () =>
      apiRequest<InvitationResult>(`/organizations/${activeOrgId}/invitations`, {
        method: "POST",
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      }),
    onSuccess: (data) => {
      setCreatedInvite(data);
      setInviteEmail("");
      void queryClient.invalidateQueries({ queryKey: ["org-members"] });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Members"
        description="Manage organization members, roles, and single-use invitation links."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          inviteMutation.mutate();
        }}
        className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-muted">Invite Email</label>
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="colleague@novatech.example.com"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted">Role</label>
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as MemberRole)}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="EMPLOYEE">EMPLOYEE</option>
            <option value="SECURITY_ANALYST">SECURITY_ANALYST</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={inviteMutation.isPending}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-emerald-400"
        >
          <UserPlus className="h-4 w-4" />
          {inviteMutation.isPending ? "Generating..." : "Create Invitation"}
        </button>
      </form>

      {createdInvite && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs">
          <p className="font-semibold text-emerald-400">
            Single-use invitation created for {createdInvite.email} ({createdInvite.role})
          </p>
          {createdInvite.invitation_token && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded border border-border bg-background px-3 py-2 font-mono">
              <span className="truncate">{createdInvite.invitation_token}</span>
              <button
                type="button"
                onClick={() =>
                  void navigator.clipboard.writeText(createdInvite.invitation_token || "")
                }
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Token
              </button>
            </div>
          )}
        </div>
      )}

      {membersQuery.isLoading ? (
        <LoadingSkeleton className="h-40" />
      ) : membersQuery.error ? (
        <ErrorState message={membersQuery.error.message} />
      ) : (
        <DataTable
          data={membersQuery.data || []}
          keyExtractor={(m) => m.id}
          columns={[
            { key: "name", header: "Name", render: (m) => m.full_name },
            { key: "email", header: "Email", render: (m) => m.email },
            {
              key: "role",
              header: "Role",
              render: (m) => (
                <span className="rounded border border-border bg-background px-2 py-0.5 text-xs font-medium">
                  {m.role}
                </span>
              ),
            },
            { key: "status", header: "Status", render: (m) => m.status },
          ]}
        />
      )}
    </div>
  );
}
