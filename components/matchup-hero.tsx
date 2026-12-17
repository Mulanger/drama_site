import Link from "next/link";
import type { Entity } from "@/lib/data/types";
import { tintClasses } from "@/lib/tints";
import { cn } from "@/lib/utils";

type Size = "lead" | "hub" | "mobile" | "row";

const frame: Record<Size, string> = {
  lead: "h-72",
  hub: "min-h-96",
  mobile: "h-48",
  row: "h-28",
};

const letter: Record<Size, string> = {
  lead: "text-monogram -bottom-24",
  hub: "text-monogram-hub -bottom-30",
  mobile: "text-monogram-mobile -bottom-16",
  row: "text-monogram-row -bottom-8",
};

const badge: Record<Size, string> = {
  lead: "size-18 border-vs text-stat",
  hub: "size-21 border-vs-hub text-title",
  mobile: "size-14 border-vs-mobile text-nav",
  row: "size-9 border-vs-mobile text-micro",
};

export function MatchupHero({
  people,
  href,
  size = "lead",
}: {
  people: Entity[];
  href?: string;
  size?: Size;
}) {
  const [left, right] = people;
  const body = (
    <div className={cn("relative flex overflow-hidden", frame[size])}>
      <Half person={left} side="left" size={size} />
      <Half person={right} side="right" size={size} />
      <span
        data-vs
        aria-hidden
        className={cn(
          "absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-surface bg-ink font-bold text-surface",
          badge[size],
        )}
      >
        VS
      </span>
    </div>
  );

  if (!href) {
    return (
      <div aria-hidden className="flex overflow-hidden">
        {body}
      </div>
    );
  }

  return (
    <Link href={href} className="block text-ink">
      {body}
    </Link>
  );
}

function Half({
  person,
  side,
  size,
}: {
  person: Entity | undefined;
  side: "left" | "right";
  size: Size;
}) {
  const tint = tintClasses(person?.tint ?? "stone");
  const align = side === "right" ? "items-end text-right" : "items-start";
  return (
    <div className={cn("relative flex-1 overflow-hidden px-6 py-5", tint.bg, size === "mobile" && "px-4 py-3.5")}>
      <span
        data-monogram
        aria-hidden
        className={cn(
          "pointer-events-none absolute font-bold",
          letter[size],
          tint.mark,
          side === "right" ? "-right-2" : "-left-4",
        )}
      >
        {person?.monogram ?? "?"}
      </span>
      {person && size !== "row" ? (
        <div className={cn("relative flex flex-col gap-0.5", align)}>
          <span className={cn("text-title", size === "mobile" && "text-subhead", tint.ink)}>
            {person.displayName}
          </span>
          {size !== "mobile" ? (
            <span className={cn("text-meta-sm", tint.meta)}>{person.channelLabel}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
