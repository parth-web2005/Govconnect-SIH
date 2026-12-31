import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<string, Tone> = {
  CONNECTED: "success",
  VERIFIED: "success",
  SUCCESS: "success",
  APPROVED: "success",
  GRANTED: "success",
  COMPLETED: "success",
  AVAILABLE: "success",
  ACTIVE: "success",
  PENDING: "warning",
  IN_PROGRESS: "warning",
  IN_VERIFICATION: "warning",
  UNDER_REVIEW: "warning",
  INFO_REQUESTED: "warning",
  QUEUED: "warning",
  RETRYING: "warning",
  DEGRADED: "warning",
  MAINTENANCE: "warning",
  LIMITED: "warning",
  SUBMITTED: "info",
  DRAFT: "neutral",
  NOT_REQUESTED: "neutral",
  SKIPPED: "neutral",
  OFFLINE: "danger",
  FAILED: "danger",
  REJECTED: "danger",
  DENIED: "danger",
  REVOKED: "danger",
  EXPIRED: "danger",
  UNVERIFIED: "danger",
  UNAVAILABLE: "danger",
};

const toneClass: Record<Tone, string> = {
  success: "bg-success/12 text-success border-success/30",
  warning: "bg-warning/15 text-warning-foreground border-warning/40",
  danger: "bg-destructive/10 text-destructive border-destructive/30",
  info: "bg-info/10 text-info border-info/30",
  neutral: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({
  status,
  className,
  showDot = true,
}: {
  status: string;
  className?: string;
  showDot?: boolean;
}) {
  const tone = TONES[status] ?? "neutral";
  const label = status.replace(/_/g, " ").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
        toneClass[tone],
        className,
      )}
    >
      {showDot && (
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full bg-current",
            (tone === "warning" || tone === "danger") && "pulse-dot",
          )}
        />
      )}
      {label}
    </span>
  );
}
