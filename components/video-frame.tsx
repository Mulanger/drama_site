import Link from "next/link";
import { VideoStage } from "@/components/video-stage";
import { readVideoConfig } from "@/lib/video-config";
import { formatDuration, platformChip } from "@/lib/format";
import { clientPlaybackFor, type HostedFile, type VideoSource } from "@/lib/video-source";
import type { VideoView } from "@/lib/view/desk";

export function VideoFrame({
  video,
  href,
  radius = "video",
  showMeta = false,
  file = "16x9",
  initialActive = false,
  source,
}: {
  video: VideoView;
  href?: string;
  radius?: "video" | "video-tight";
  showMeta?: boolean;
  /** Rendered file used when VIDEO_SOURCE is self_hosted. 16x9 unless asked for 9x16. */
  file?: HostedFile;
  /**
   * Opens the player during the first render. Pages leave this false so the
   * iframe and the file URL stay out of the initial document.
   */
  initialActive?: boolean;
  /** Overrides the server VIDEO_SOURCE read. Useful in tests. */
  source?: VideoSource;
}) {
  const config = readVideoConfig();
  const playback = clientPlaybackFor(video, {
    source: source ?? config.source,
    parents: config.parents,
    file,
  });
  const chip = platformChip(
    video.sourcePlatform,
    video.vodOffsetSec,
    video.live,
    video.sourceVodId,
  );

  const frame = (
    <VideoStage
      presentation={{
        title: video.title,
        chip,
        durationLabel: formatDuration(video.durationSec),
        caption: video.caption,
        captionKeyword: video.captionKeyword,
        monogram: video.person?.monogram ?? "?",
        sourceRemoved: video.sourceRemoved,
        thumbnailUrl: video.thumbnailUrl,
        radius,
      }}
      playback={playback}
      initialActive={initialActive}
    />
  );

  const meta = showMeta ? (
    <span className="flex flex-col gap-1.5 pt-3.5">
      <span className="text-meta-sm text-quiet">
        {video.person?.displayName ?? "Creator"} · {video.whenLabel} · {chip}
      </span>
      <span className="text-body font-semibold text-ink">{video.title}</span>
    </span>
  ) : null;

  return (
    <div>
      {frame}
      {href && showMeta ? (
        <Link href={href} className="block text-ink hover:text-signal">
          {meta}
        </Link>
      ) : (
        meta
      )}
      {href && !showMeta ? (
        <Link href={href} className="sr-only">
          Open {video.title || "video"}
        </Link>
      ) : null}
    </div>
  );
}
