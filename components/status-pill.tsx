import type { DramaStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const copy: Record<DramaStatus, string> = {
  NEW_DRAMA: "New drama",
  NEW_RESPONSE: "New response",
  NEW_VIDEO: "New video",
  COOLING: "Cooling",
  ARCHIVED: "Archived",
};

const tone: Record<DramaStatus, string> = {
  NEW_DRAMA: "bg-signal text-surface",
  NEW_RESPONSE: "bg-reply text-surface",
  NEW_VIDEO: "bg-ink text-surface",
  COOLING: "bg-cooling text-cooling-ink",
  ARCHIVED: "bg-archived text-archived-ink",
};

export function statusLabel(status: DramaStatus): string {
  return copy[status];
}

export function StatusPill({
  status,
  compact = false,
  short = false,
}: {
  status: DramaStatus;
  compact?: boolean;
  short?: boolean;
}) {
  const label = short ? shortLabel(status) : copy[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill font-semibold uppercase",
        compact ? "h-6 px-2 text-micro" : "h-7 px-2.5 text-pill",
        tone[status],
      )}
    >
      <StatusMark status={status} />
      {label}
    </span>
  );
}

function shortLabel(status: DramaStatus): string {
  if (status === "NEW_DRAMA") return "New";
  if (status === "NEW_RESPONSE") return "Response";
  if (status === "NEW_VIDEO") return "Video";
  return copy[status];
}

function StatusMark({ status }: { status: DramaStatus }) {
  if (status === "NEW_DRAMA") {
    return <span aria-hidden className="size-1.5 rounded-full bg-surface" />;
  }
  if (status === "COOLING") {
    return <span aria-hidden className="size-1.5 rounded-full bg-cooling-dot" />;
  }
  if (status === "NEW_RESPONSE") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
      </svg>
    );
  }
  if (status === "NEW_VIDEO") {
    return (
      <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden>
        <path d="M6 3.5v17l15-8.5z" fill="currentColor" />
      </svg>
    );
  }
  return null;
}
