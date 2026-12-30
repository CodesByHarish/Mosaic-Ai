import { cn } from "@/lib/utils/cn";
import type { ProcessingState, RiskLevel, SecurityDecision } from "@/types/contracts";

const DECISION_STYLES: Record<SecurityDecision, string> = {
  ALLOW: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  REVIEW: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  PROTECT: "bg-red-500/15 text-red-400 border-red-500/30",
};

export function SecurityStatusBadge({
  decision,
  className,
}: {
  decision: SecurityDecision;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tracking-wide",
        DECISION_STYLES[decision],
        className
      )}
    >
      {decision}
    </span>
  );
}

const STATE_STYLES: Record<ProcessingState | "IN_DEVELOPMENT", string> = {
  IDLE: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  PROCESSING: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  COMPLETED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  FAILED: "bg-red-500/15 text-red-400 border-red-500/30",
  UNAVAILABLE: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  IN_DEVELOPMENT: "bg-amber-500/10 text-amber-300 border-amber-500/25",
};

export function ModuleStatusBadge({
  status,
  className,
}: {
  status: ProcessingState | "IN_DEVELOPMENT";
  className?: string;
}) {
  const label = status === "IN_DEVELOPMENT" ? "Module in development" : status;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        STATE_STYLES[status],
        className
      )}
    >
      {label}
    </span>
  );
}

const RISK_STYLES: Record<RiskLevel, string> = {
  LOW: "text-emerald-400",
  MEDIUM: "text-amber-400",
  HIGH: "text-orange-400",
  CRITICAL: "text-red-400",
  UNKNOWN: "text-muted",
};

export function RiskIndicator({
  level,
  className,
}: {
  level: RiskLevel;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", RISK_STYLES[level], className)}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {level}
    </span>
  );
}
