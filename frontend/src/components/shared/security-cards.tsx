import { ArrowRight, Clock, ShieldAlert } from "lucide-react";
import { RiskIndicator, SecurityStatusBadge } from "@/components/shared/badges";
import type {
  ActivityItem,
  EvaluationResponse,
  EvidencePath as EvidencePathType,
  SecurityAlert,
} from "@/types/contracts";

export function EvidencePath({ path }: { path: EvidencePathType }) {
  return (
    <div className="rounded-md border border-border bg-background/60 p-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-foreground">
        {path.nodes.map((node, idx) => (
          <span key={`${path.path_id}-${idx}`} className="inline-flex items-center gap-1.5">
            <span className="rounded border border-border bg-card px-2 py-0.5">{node}</span>
            {idx < path.nodes.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-primary" />}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">{path.description}</p>
    </div>
  );
}

export function RedactionPreview({
  original,
  redacted,
}: {
  original: string;
  redacted?: string | null;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="rounded-md border border-border bg-background/60 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Original Draft
        </div>
        <p className="mt-1.5 whitespace-pre-wrap font-mono text-xs text-foreground">{original}</p>
      </div>
      <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
          Protected / Redacted Preview
        </div>
        <p className="mt-1.5 whitespace-pre-wrap font-mono text-xs text-foreground">
          {redacted || "No safe redaction preview available."}
        </p>
      </div>
    </div>
  );
}

export function SecurityDecisionCard({
  evaluation,
  originalContent,
}: {
  evaluation: EvaluationResponse;
  originalContent?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <SecurityStatusBadge decision={evaluation.decision} />
          <RiskIndicator level={evaluation.risk_level} />
          <span className="rounded border border-border bg-background px-2 py-0.5 text-[11px] font-mono text-muted">
            engine: {evaluation.engine_mode}
          </span>
        </div>
        <span className="text-xs text-muted">
          Affected individuals: <strong className="text-foreground">{evaluation.affected_people}</strong>
        </span>
      </div>

      <p className="text-sm text-foreground">{evaluation.explanation}</p>

      {evaluation.evidence_paths.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">
            Inference Evidence Paths
          </div>
          {evaluation.evidence_paths.map((path) => (
            <EvidencePath key={path.path_id} path={path} />
          ))}
        </div>
      )}

      {originalContent && evaluation.safe_content && (
        <RedactionPreview original={originalContent} redacted={evaluation.safe_content} />
      )}
    </div>
  );
}

export function AlertCard({
  alert,
  onResolve,
}: {
  alert: SecurityAlert;
  onResolve?: (id: string) => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-400" />
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{alert.event_type}</span>
            <span className="rounded border border-border px-1.5 py-0.5 text-[10px] font-semibold text-muted">
              {alert.severity}
            </span>
            <span className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-primary">
              {alert.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Recorded {new Date(alert.created_at).toLocaleString()}
          </p>
        </div>
      </div>
      {onResolve && alert.status !== "RESOLVED" && (
        <button
          type="button"
          onClick={() => onResolve(alert.id)}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary"
        >
          Mark Resolved
        </button>
      )}
    </div>
  );
}

export function ActivityTimeline({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return <p className="text-xs text-muted">No recorded activity yet.</p>;
  }
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-start justify-between gap-3 rounded-md border border-border bg-background/50 px-3 py-2.5"
        >
          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-3.5 w-3.5 text-primary" />
            <div>
              <p className="text-xs font-medium text-foreground">{item.action}</p>
              <p className="text-[11px] text-muted">
                {item.resource_type}
                {item.resource_id ? ` • ${item.resource_id.slice(0, 8)}` : ""}
              </p>
            </div>
          </div>
          <span className="text-[11px] text-muted">
            {new Date(item.created_at).toLocaleTimeString()}
          </span>
        </li>
      ))}
    </ul>
  );
}
