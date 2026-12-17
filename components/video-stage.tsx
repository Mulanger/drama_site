"use client";

import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import Image from "next/image";
import { FRAME_POSTER, resolvePosterSrc } from "@/lib/poster";
import { embedSrcFor, type ClientPlayback } from "@/lib/video-source";
import { cn } from "@/lib/utils";

export type VideoPresentation = {
  title: string;
  chip: string;
  durationLabel: string;
  caption: string;
  captionKeyword: string | null;
  monogram: string;
  sourceRemoved: boolean;
  thumbnailUrl: string | null;
  radius: "video" | "video-tight";
};

/**
 * Closed on first paint. The iframe or `<video>` mounts only after the
 * play button, so the document does not include a third-party player
 * or, in twitch_embed mode, a rendered MP4 URL.
 */
export function VideoStage({
  presentation,
  playback,
  initialActive = false,
}: {
  presentation: VideoPresentation;
  playback: ClientPlayback;
  initialActive?: boolean;
}) {
  const [active, setActive] = useState(initialActive);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playing = active && playback.action !== "notice";

  useEffect(() => {
    if (!active) return;
    const node = noticeRef.current ?? frameRef.current ?? videoRef.current;
    node?.focus();
  }, [active]);

  function activate(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setActive(true);
  }

  return (
    <span
      data-video-frame
      className={cn(
        "relative block aspect-video overflow-hidden bg-video",
        presentation.radius === "video" ? "rounded-video" : "rounded-video-tight",
      )}
    >
      {playing ? (
        <Player
          playback={playback}
          title={presentation.title}
          frameRef={frameRef}
          videoRef={videoRef}
        />
      ) : (
        <>
          <ClipPoster thumbnailUrl={presentation.thumbnailUrl} />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-2 -bottom-14 text-monogram-video text-video-mark"
          >
            {presentation.monogram}
          </span>
        </>
      )}
      {playing ? null : (
        <span className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-1.5">
          <span className="flex min-w-0 flex-col items-start gap-1">
            <span
              data-chip="platform"
              className="max-w-full rounded-chip bg-chip px-2 py-1 text-micro text-surface uppercase"
            >
              {presentation.chip}
            </span>
            {presentation.sourceRemoved ? (
              <span
                data-chip="private"
                className="inline-flex max-w-full items-center gap-1 rounded-chip bg-caption px-2 py-1 text-micro text-ink uppercase"
              >
                <LockIcon />
                Original private
              </span>
            ) : null}
          </span>
          <span
            data-chip="duration"
            className="shrink-0 rounded-chip bg-scrim px-1.5 py-0.5 text-caption-text text-surface"
          >
            {presentation.durationLabel}
          </span>
        </span>
      )}
      {active ? null : (
        <button
          type="button"
          className="absolute top-[44%] left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 appearance-none items-center justify-center rounded-full border-0 bg-surface p-0 text-ink"
          aria-label={presentation.title ? `Play ${presentation.title}` : "Play video"}
          onClick={activate}
        >
          <PlayIcon />
        </button>
      )}
      {active && playback.action === "notice" ? (
        <p
          ref={noticeRef}
          tabIndex={-1}
          role="status"
          data-playback-notice
          className="absolute inset-x-4 top-[38%] text-center text-ui text-surface"
        >
          {playback.notice}
        </p>
      ) : null}
      {playing ? null : (
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-caption bg-caption-bar px-2 py-0.5 text-caption-text whitespace-nowrap text-surface">
          <Caption text={presentation.caption} keyword={presentation.captionKeyword} />
        </span>
      )}
    </span>
  );
}

function ClipPoster({ thumbnailUrl }: { thumbnailUrl: string | null }) {
  const [failed, setFailed] = useState(false);
  const src = resolvePosterSrc(thumbnailUrl, failed);
  if (src === FRAME_POSTER) {
    return (
      <Image
        src={FRAME_POSTER}
        alt=""
        fill
        sizes="(min-width: 768px) 320px, 224px"
        className="object-cover"
      />
    );
  }
  return (
    // Arbitrary https hosts (Twitch, Kick, YouTube, and anything else ingested).
    // next/image rejects a hostname that is not listed in remotePatterns.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function Player({
  playback,
  title,
  frameRef,
  videoRef,
}: {
  playback: ClientPlayback;
  title: string;
  frameRef: RefObject<HTMLIFrameElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
}) {
  if (playback.action === "embed" && playback.mode === "twitch_embed") {
    const runtime = typeof window === "undefined" ? null : window.location.hostname;
    return (
      <iframe
        ref={frameRef}
        src={embedSrcFor(playback, runtime)}
        title={title || "Video"}
        allowFullScreen
        allow="autoplay; fullscreen"
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  }

  if (playback.action === "file" && playback.mode === "self_hosted") {
    return (
      <video
        ref={videoRef}
        controls
        playsInline
        preload="none"
        poster={playback.poster ?? undefined}
        src={playback.src}
        aria-label={title || "Video"}
        className="absolute inset-0 h-full w-full bg-video"
      />
    );
  }

  return null;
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
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
