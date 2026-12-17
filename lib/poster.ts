/** Local stand-in. The frame behind it uses the `video` background token. */
export const FRAME_POSTER = "/posters/frame.png";

/** https URLs only. Empty, relative, and http values use the local frame. */
export function isRemoteThumbnail(value: string | null | undefined): value is string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return false;
  try {
    return new URL(trimmed).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Pre-play poster. A failed load uses the same local frame as a missing URL.
 */
export function resolvePosterSrc(
  thumbnailUrl: string | null | undefined,
  failed = false,
): string {
  if (!failed && isRemoteThumbnail(thumbnailUrl)) return thumbnailUrl.trim();
  return FRAME_POSTER;
}
