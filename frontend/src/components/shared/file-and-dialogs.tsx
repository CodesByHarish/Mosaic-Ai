"use client";

import { FileText, UploadCloud } from "lucide-react";
import type { ReactNode } from "react";
import { ModuleStatusBadge } from "@/components/shared/badges";
import type { ProcessingState, Recipient } from "@/types/contracts";

export function FileDropzone({
  onFilesSelected,
  disabled = false,
  disabledReason,
}: {
  onFilesSelected?: (files: FileList) => void;
  disabled?: boolean;
  disabledReason?: string;
}) {
  return (
    <label
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors ${
        disabled
          ? "cursor-not-allowed border-border bg-background/40 opacity-60"
          : "cursor-pointer border-border bg-background/60 hover:border-primary"
      }`}
    >
      <UploadCloud className="h-7 w-7 text-muted" />
      <span className="mt-2 text-sm font-medium text-foreground">
        {disabled ? "Upload disabled in foundation phase" : "Drop files here or click to browse"}
      </span>
      <span className="mt-1 text-xs text-muted">
        {disabledReason || "Supports PDF, DOCX, CSV, and TXT documents"}
      </span>
      <input
        type="file"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0 && onFilesSelected) {
            onFilesSelected(e.target.files);
          }
        }}
      />
    </label>
  );
}

export function FilePreview({
  filename,
  fileType,
  fileSizeBytes,
}: {
  filename: string;
  fileType: string;
  fileSizeBytes: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2">
      <div className="flex items-center gap-2.5">
        <FileText className="h-4 w-4 text-primary" />
        <div>
          <p className="text-xs font-medium text-foreground">{filename}</p>
          <p className="text-[11px] text-muted">
            {fileType} • {(fileSizeBytes / 1024).toFixed(1)} KB
          </p>
        </div>
      </div>
    </div>
  );
}

export function RecipientSelector({
  recipients,
  selectedIds,
  onChange,
  disabled = false,
}: {
  recipients: Recipient[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}) {
  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-1.5 rounded-md border border-border bg-background p-2">
      {recipients.length === 0 ? (
        <p className="p-2 text-xs text-muted">No recipients configured yet.</p>
      ) : (
        recipients.map((rec) => (
          <label
            key={rec.id}
            className="flex cursor-pointer items-center justify-between rounded px-2 py-1.5 text-xs hover:bg-card"
          >
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                disabled={disabled}
                checked={selectedIds.includes(rec.id)}
                onChange={() => toggle(rec.id)}
                className="rounded border-border text-primary"
              />
              <span className="font-medium text-foreground">{rec.name}</span>
            </div>
            <span className="text-[11px] text-muted">{rec.recipient_type}</span>
          </label>
        ))
      )}
    </div>
  );
}

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  destructive = false,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-2 text-sm text-muted">{description}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-border/40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
              destructive
                ? "bg-danger text-white hover:bg-red-600"
                : "bg-primary text-primary-foreground hover:bg-emerald-400"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function IntegrationCard({
  name,
  description,
  status,
  action,
  icon,
}: {
  name: string;
  description: string;
  status: ProcessingState | "IN_DEVELOPMENT";
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {icon && <div className="rounded-md border border-border bg-background p-2">{icon}</div>}
          <div>
            <h3 className="text-sm font-semibold text-foreground">{name}</h3>
            <p className="mt-0.5 text-xs text-muted">{description}</p>
          </div>
        </div>
        <ModuleStatusBadge status={status} />
      </div>
      {action && <div className="flex justify-end">{action}</div>}
    </div>
  );
}
