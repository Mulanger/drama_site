import { dramaStatuses, type DramaStatus } from "@/lib/data/types";

export type PillPatch = {
  id: string;
  statusPill: DramaStatus;
  heatScore: number;
  heatLabel: string | null;
};

function isStatus(value: string): value is DramaStatus {
  return (dramaStatuses as readonly string[]).includes(value);
}

/** Maps a Realtime drama_pills row. Unknown statuses are ignored. */
export function pillPatchFromRow(value: unknown): PillPatch | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  if (typeof row.id !== "string" || row.id.length === 0) return null;
  if (typeof row.status_pill !== "string" || !isStatus(row.status_pill)) return null;
  const heat =
    typeof row.heat_score === "number"
      ? row.heat_score
      : typeof row.heat_score === "string"
        ? Number(row.heat_score)
        : Number.NaN;
  if (!Number.isFinite(heat)) return null;
  return {
    id: row.id,
    statusPill: row.status_pill,
    heatScore: heat,
    heatLabel: typeof row.heat_label === "string" ? row.heat_label : null,
  };
}
