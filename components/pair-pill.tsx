"use client";

import Link from "next/link";
import { usePillPatch } from "@/components/pill-live";
import { StatusPill } from "@/components/status-pill";
import type { DramaStatus } from "@/lib/data/types";

export function PairPill({
  href,
  status,
  label,
  short = false,
  pillId,
}: {
  href: string;
  status: DramaStatus;
  label: string;
  short?: boolean;
  pillId?: string;
}) {
  const patch = usePillPatch(pillId);
  const liveStatus = patch?.statusPill ?? status;
  return (
    <Link
      href={href}
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill border border-rule bg-surface ps-2 pe-4 text-nav text-ink hover:text-signal"
    >
      <StatusPill status={liveStatus} compact={short} short={short} />
      <span>{label}</span>
    </Link>
  );
}
