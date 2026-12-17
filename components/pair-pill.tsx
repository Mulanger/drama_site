import Link from "next/link";
import type { DramaStatus } from "@/lib/data/types";
import { StatusPill } from "@/components/status-pill";

export function PairPill({
  href,
  status,
  label,
  short = false,
}: {
  href: string;
  status: DramaStatus;
  label: string;
  short?: boolean;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill border border-rule bg-surface ps-2 pe-4 text-nav text-ink hover:text-signal"
    >
      <StatusPill status={status} compact={short} short={short} />
      <span>{label}</span>
    </Link>
  );
}
