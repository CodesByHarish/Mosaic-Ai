"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  ConfirmationDialog,
  DataTable,
  ErrorState,
  FilterDropdown,
  LoadingSkeleton,
  PageHeader,
  SearchInput,
} from "@/components/shared";
import { apiRequest } from "@/lib/api/client";
import { useAppStore } from "@/stores/app-store";
import type { PaginatedResponse, Recipient, RecipientType } from "@/types/contracts";

const recipientSchema = z.object({
  name: z.string().min(1, "Name is required"),
  recipient_type: z.enum([
    "EXTERNAL_VENDOR",
    "CUSTOMER",
    "INDIVIDUAL",
    "ORGANIZATION",
    "AI_SERVICE",
    "PUBLIC_AUDIENCE",
    "MEETING_AUDIENCE",
  ]),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  domain: z.string().optional(),
  description: z.string().optional(),
});

type RecipientFormValues = z.infer<typeof recipientSchema>;

const RECIPIENT_TYPE_OPTIONS = [
  { label: "All Types", value: "" },
  { label: "External Vendor", value: "EXTERNAL_VENDOR" },
  { label: "Customer", value: "CUSTOMER" },
  { label: "Individual", value: "INDIVIDUAL" },
  { label: "Organization", value: "ORGANIZATION" },
  { label: "AI Service", value: "AI_SERVICE" },
  { label: "Public Audience", value: "PUBLIC_AUDIENCE" },
  { label: "Meeting Audience", value: "MEETING_AUDIENCE" },
];

export default function RecipientsPage() {
  const queryClient = useQueryClient();
  const activeOrgId = useAppStore((s) => s.activeOrganizationId);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Recipient | null>(null);

  const recipientsQuery = useQuery({
    queryKey: ["recipients", activeOrgId, search, typeFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (typeFilter) params.set("recipient_type", typeFilter);
      const qs = params.toString();
      return apiRequest<PaginatedResponse<Recipient>>(`/recipients${qs ? `?${qs}` : ""}`);
    },
    enabled: Boolean(activeOrgId),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RecipientFormValues>({
    resolver: zodResolver(recipientSchema),
    defaultValues: { recipient_type: "EXTERNAL_VENDOR" },
  });

  const createMutation = useMutation({
    mutationFn: (values: RecipientFormValues) =>
      apiRequest<Recipient>("/recipients", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          email: values.email || null,
          domain: values.domain || null,
          description: values.description || null,
        }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recipients"] });
      reset();
      setShowCreate(false);
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<Recipient>(`/recipients/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recipients"] });
      setArchiveTarget(null);
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recipients"
        description="Manage external vendors, customers, AI services, and audiences tracked by Mosaic AI."
        actions={
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            Add Recipient
          </button>
        }
      />

      {showCreate && (
        <form
          onSubmit={handleSubmit((v) => createMutation.mutate(v))}
          className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-medium text-muted">Recipient Name *</label>
            <input
              {...register("name")}
              placeholder="Northstar Staffing"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Recipient Type *</label>
            <select
              {...register("recipient_type")}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {RECIPIENT_TYPE_OPTIONS.filter((o) => o.value).map((opt) => (
                <option key={opt.value} value={opt.value as RecipientType}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Primary Email</label>
            <input
              {...register("email")}
              placeholder="contact@vendor.example.com"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Domain</label>
            <input
              {...register("domain")}
              placeholder="vendor.example.com"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted">Description</label>
            <input
              {...register("description")}
              placeholder="External staffing partner"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-md bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground"
            >
              {createMutation.isPending ? "Saving..." : "Save Recipient"}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search recipients by name, email, or domain..."
          className="flex-1"
        />
        <FilterDropdown
          label="Filter recipient type"
          value={typeFilter}
          onChange={setTypeFilter}
          options={RECIPIENT_TYPE_OPTIONS}
        />
      </div>

      {recipientsQuery.isLoading ? (
        <LoadingSkeleton className="h-48" />
      ) : recipientsQuery.error ? (
        <ErrorState
          message={recipientsQuery.error.message}
          onRetry={() => void recipientsQuery.refetch()}
        />
      ) : (
        <DataTable
          data={recipientsQuery.data?.items || []}
          keyExtractor={(r) => r.id}
          columns={[
            {
              key: "name",
              header: "Name",
              render: (r) => (
                <div>
                  <div className="font-medium text-foreground">{r.name}</div>
                  {r.description && <div className="text-xs text-muted">{r.description}</div>}
                </div>
              ),
            },
            {
              key: "type",
              header: "Type",
              render: (r) => (
                <span className="rounded border border-border bg-background px-2 py-0.5 text-xs text-muted">
                  {r.recipient_type}
                </span>
              ),
            },
            {
              key: "contact",
              header: "Email / Domain",
              render: (r) => (
                <span className="text-xs text-muted">{r.email || r.domain || "—"}</span>
              ),
            },
            {
              key: "actions",
              header: "Actions",
              className: "text-right",
              render: (r) => (
                <button
                  type="button"
                  title="Archive recipient"
                  onClick={() => setArchiveTarget(r)}
                  className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-muted hover:border-red-500/40 hover:text-red-400"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </button>
              ),
            },
          ]}
        />
      )}

      <ConfirmationDialog
        open={Boolean(archiveTarget)}
        title="Archive Recipient"
        description={`Are you sure you want to archive "${archiveTarget?.name}"? Historical disclosures remain preserved for auditability.`}
        confirmLabel="Archive"
        destructive
        onCancel={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveMutation.mutate(archiveTarget.id);
        }}
      />
    </div>
  );
}
