import Image from "next/image";
import Link from "next/link";
import type { VideoView } from "@/lib/view/desk";
import { formatDuration, platformChip } from "@/lib/format";
import { cn } from "@/lib/utils";

export function VideoFrame({
  video,
  href,
  radius = "video",
  showMeta = false,
}: {
  video: VideoView;
  href?: string;
  radius?: "video" | "video-tight";
  showMeta?: boolean;
}) {
  const chip = platformChip(video.sourcePlatform, video.vodOffsetSec, video.live);
  const frame = (
    <span
      data-video-frame
      className={cn(
        "relative block aspect-video overflow-hidden bg-video",
        radius === "video" ? "rounded-video" : "rounded-video-tight",
      )}
    >
      <Image
        src="/posters/frame.png"
        alt=""
        fill
        sizes="(min-width: 768px) 320px, 224px"
        className="object-cover"
      />
      <video
        className="absolute inset-0 h-full w-full opacity-0"
        poster="/posters/frame.png"
        preload="none"
        playsInline
        tabIndex={-1}
        aria-hidden
      >
        <source src={video.cdnMp4Url16x9} type="video/mp4" />
      </video>
      <span aria-hidden className="pointer-events-none absolute -right-2 -bottom-14 text-monogram-video text-video-mark">
        {video.person?.monogram ?? "?"}
      </span>
      <span className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-1.5">
        <span className="flex min-w-0 flex-col items-start gap-1">
          <span data-chip="platform" className="max-w-full rounded-chip bg-chip px-2 py-1 text-micro text-surface uppercase">
            {chip}
          </span>
          {video.sourceRemoved ? (
            <span data-chip="private" className="inline-flex max-w-full items-center gap-1 rounded-chip bg-caption px-2 py-1 text-micro text-ink uppercase">
              <LockIcon />
              Original private
            </span>
          ) : null}
        </span>
        <span data-chip="duration" className="shrink-0 rounded-chip bg-scrim px-1.5 py-0.5 text-caption-text text-surface">
          {formatDuration(video.durationSec)}
        </span>
      </span>
      <span aria-hidden className="absolute top-[44%] left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-surface">
        <PlayIcon />
      </span>
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-caption bg-caption-bar px-2 py-0.5 text-caption-text whitespace-nowrap text-surface">
        <Caption text={video.caption} keyword={video.captionKeyword} />
      </span>
    </span>
  );

  const meta = showMeta ? (
    <span className="flex flex-col gap-1.5 pt-3.5">
      <span className="text-meta-sm text-quiet">
        {video.person?.displayName ?? "Test creator"} · {video.whenLabel} · {chip}
      </span>
      <span className="text-body font-semibold text-ink">{video.title}</span>
    </span>
  ) : null;

  if (!href) {
    return (
      <div>
        {frame}
        {meta}
      </div>
    );
  }

  return (
    <Link href={href} className="block text-ink hover:text-signal">
      {frame}
      {meta}
    </Link>
  );
}

function Caption({ text, keyword }: { text: string; keyword: string | null }) {
  if (!keyword) return text;
  const index = text.toLowerCase().indexOf(keyword.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="text-caption">{text.slice(index, index + keyword.length)}</span>
      {text.slice(index + keyword.length)}
    </>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" className="text-ink" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
