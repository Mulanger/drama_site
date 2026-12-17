"use client";

import Link from "next/link";
import { usePillPatch } from "@/components/pill-live";
import { heatLabelClass, heatTone } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PillView } from "@/lib/view/desk";

const bar: Record<string, string> = {
  signal: "bg-signal",
  ink: "bg-ink",
  cooling: "bg-heat-cool",
};

export function HeatBoard({ pills }: { pills: PillView[] }) {
  return (
    <aside aria-labelledby="heat" className="flex flex-col rounded-card border border-rule bg-surface px-5 pt-5 pb-4">
      <div className="mb-1.5 flex items-baseline justify-between">
        <h2 id="heat" className="text-stat text-ink">
          Heat board
        </h2>
        <span className="text-meta-sm text-quiet">Last 60 min</span>
      </div>
      <ol className="flex flex-col">
        {pills.map((pill, index) => (
          <HeatRow key={pill.id} pill={pill} last={index === pills.length - 1} index={index} />
        ))}
      </ol>
      <p className="mt-auto pt-4 text-meta-sm text-quiet">
        Heat blends test clip velocity, chat spikes and test posts. At 75 the desk picks it up.{" "}
        <Link href="/how-heat-works" className="font-medium text-ink underline">
          How heat works
        </Link>
      </p>
    </aside>
  );
}

function HeatRow({
  pill,
  index,
  last,
}: {
  pill: PillView;
  index: number;
  last: boolean;
}) {
  const patch = usePillPatch(pill.id);
  const status = patch?.statusPill ?? pill.statusPill;
  const heatScore = patch?.heatScore ?? pill.heatScore;
  const heatLabel = patch?.heatLabel ?? pill.heatLabel;
  const tone = heatTone(heatScore, status);
  return (
    <li className={cn("flex flex-col gap-2 py-3.5", !last && "border-b border-rule-soft")}>
      <div className="flex items-center gap-3">
        <span className="w-5 text-meta font-semibold text-rank">
          {String(index + 1).padStart(2, "0")}
        </span>
        <Link href={`/drama/${pill.slug}`} className="flex-1 text-subhead font-semibold text-ink hover:text-signal">
          {pill.pairLabel}
        </Link>
        <span className="text-title tabular-nums">{heatScore}</span>
      </div>
      <div className="ml-8 flex items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-heat bg-rule-soft">
          <div
            className={cn("h-1.5", bar[tone])}
            style={{ width: `${Math.max(0, Math.min(100, heatScore))}%` }}
          />
        </div>
        <span className={cn("text-micro uppercase", heatLabelClass(status, heatLabel))}>
          {heatLabel}
        </span>
      </div>
    </li>
  );
}
