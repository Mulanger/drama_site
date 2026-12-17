"use client";

import { useState } from "react";
import type { Poll as PollData } from "@/lib/data/types";
import { tintClasses } from "@/lib/tints";

export function Poll({ poll }: { poll: PollData }) {
  const [selected, setSelected] = useState(poll.selectedOptionId);
  const total = poll.options.reduce((sum, option) => sum + option.votes, 0) || 1;

  return (
    <section aria-labelledby="poll-h" className="flex flex-col gap-3.5 rounded-card border border-rule bg-surface p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="poll-h" className="text-card-title text-ink">
          {poll.question}
        </h2>
        <span className="text-meta-sm whitespace-nowrap text-quiet">Test poll</span>
      </div>
      {poll.options.map((option) => {
        const share = Math.round((option.votes / total) * 100);
        const chosen = selected === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={chosen}
            onClick={() => setSelected(option.id)}
            className={`relative h-12 overflow-hidden rounded-video-tight border text-left ${chosen ? "border-ink" : "border-rule"} bg-surface`}
          >
            <span aria-hidden className={`absolute inset-y-0 left-0 ${tintClasses(option.tint).bg}`} style={{ width: `${share}%` }} />
            <span className="relative flex justify-between px-4 text-nav text-ink">
              <span>{chosen ? `${option.label} · your test vote` : option.label}</span>
              <span className="font-semibold">{share}%</span>
            </span>
          </button>
        );
      })}
      <span className="text-meta-sm text-quiet">Not a verdict. The test VOD comparison is in the timeline.</span>
    </section>
  );
}
