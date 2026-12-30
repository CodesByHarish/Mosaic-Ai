"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MosaicLogo } from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type { Organization } from "@/types/contracts";

export default function OnboardingPage() {
  const router = useRouter();
  const setActiveOrganizationId = useAppStore((s) => s.setActiveOrganizationId);

  const [mode, setMode] = useState<"create" | "invite">("create");
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("11-50");
  const [website, setWebsite] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [inviteToken, setInviteToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const org = await apiRequest<Organization>("/organizations", {
        method: "POST",
        body: JSON.stringify({
          name,
          industry: industry || null,
          company_size: companySize || null,
          website: website || null,
          timezone,
        }),
      });
      setActiveOrganizationId(org.id);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create organization.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const org = await apiRequest<Organization>("/invitations/accept", {
        method: "POST",
        body: JSON.stringify({ token: inviteToken.trim() }),
      });
      setActiveOrganizationId(org.id);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to accept invitation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg space-y-6 rounded-lg border border-border bg-card p-8">
        <div className="flex flex-col items-center text-center">
          <MosaicLogo />
          <h1 className="mt-4 text-xl font-semibold text-foreground">
            Organization Onboarding
          </h1>
          <p className="mt-1 text-xs text-muted">
            Create a new organization workspace or accept an administrator invitation token.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-background p-1">
          <button
            type="button"
            onClick={() => setMode("create")}
            className={`rounded py-1.5 text-xs font-medium ${
              mode === "create" ? "bg-card text-foreground" : "text-muted"
            }`}
          >
            Create Organization
          </button>
          <button
            type="button"
            onClick={() => setMode("invite")}
            className={`rounded py-1.5 text-xs font-medium ${
              mode === "invite" ? "bg-card text-foreground" : "text-muted"
            }`}
          >
            Accept Invitation
          </button>
        </div>

        {error && (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {error}
          </div>
        )}

        {mode === "create" ? (
          <form onSubmit={handleCreateOrg} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted">Organization Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="NovaTech Solutions"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-muted">Industry</label>
                <input
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Enterprise Software"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted">Company Size</label>
                <select
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="500+">500+</option>
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-muted">Website URL</label>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://novatech.example.com"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted">Timezone</label>
                <input
                  required
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  placeholder="UTC"
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-emerald-400 disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Organization"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAcceptInvite} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted">Invitation Token *</label>
              <input
                required
                value={inviteToken}
                onChange={(e) => setInviteToken(e.target.value)}
                placeholder="Paste single-use invitation token"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-emerald-400 disabled:opacity-50"
            >
              {submitting ? "Verifying..." : "Accept & Join Organization"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
