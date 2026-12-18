"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { tintClasses } from "@/lib/tints";
import { storyClipEmbedUrl, type StoryCreator } from "@/lib/stories";
import { cn } from "@/lib/utils";

function clipCountLabel(count: number): string {
  return `${count} ${count === 1 ? "clip" : "clips"}`;
}

export function StoriesDesk({ creators }: { creators: StoryCreator[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [clipIndex, setClipIndex] = useState(0);
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  const [parent, setParent] = useState("localhost");

  const mark = useCallback((id: string) => {
    setSeen((current) => {
      if (current.has(id)) return current;
      const next = new Set(current);
      next.add(id);
      return next;
    });
  }, []);

  const show = useCallback(
    (creatorId: string, index: number) => {
      const creator = creators.find((item) => item.id === creatorId);
      const clip = creator?.clips[index];
      if (!creator || !clip) return;
      setOpenId(creatorId);
      setClipIndex(index);
      mark(clip.id);
    },
    [creators, mark],
  );

  const open = useCallback(
    (creatorId: string) => {
      const creator = creators.find((item) => item.id === creatorId);
      if (!creator || creator.clips.length === 0) return;
      setParent(window.location.hostname || "localhost");
      const unseen = creator.clips.findIndex((clip) => !seen.has(clip.id));
      show(creatorId, unseen === -1 ? 0 : unseen);
    },
    [creators, seen, show],
  );

  const step = useCallback(
    (delta: number) => {
      const creatorIndex = creators.findIndex((item) => item.id === openId);
      const creator = creators[creatorIndex];
      if (!creator) return;
      const nextIndex = clipIndex + delta;
      if (nextIndex >= 0 && nextIndex < creator.clips.length) {
        show(creator.id, nextIndex);
        return;
      }
      if (delta > 0) {
        const nextCreator = creators[creatorIndex + 1];
        if (!nextCreator || nextCreator.clips.length === 0) {
          setOpenId(null);
          return;
        }
        show(nextCreator.id, 0);
        return;
      }
      const previous = creators[creatorIndex - 1];
      if (!previous || previous.clips.length === 0) return;
      show(previous.id, previous.clips.length - 1);
    },
    [clipIndex, creators, openId, show],
  );

  const close = useCallback(() => setOpenId(null), []);
  const openCreator = creators.find((item) => item.id === openId) ?? null;

  return (
    <section className="mx-auto w-full max-w-page" data-stories-row>
      <div className="px-page-mobile pt-6 md:px-page">
        <h1 className="text-section">Stories</h1>
        <p className="mt-1 max-w-xl text-meta text-quiet">
          {creators.length === 0
            ? "No clips yet. A creator shows up here once they have a clip on the desk."
            : "Tap a creator to watch their clips."}
        </p>
      </div>
      {creators.length > 0 ? (
        <ul className="flex gap-4 overflow-x-auto px-page-mobile py-6 md:px-page">
          {creators.map((creator) => {
            const viewed = creator.clips.every((clip) => seen.has(clip.id));
            const tint = tintClasses(creator.tint);
            return (
              <li key={creator.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => open(creator.id)}
                  aria-label={
                    viewed
                      ? `${creator.displayName}, ${clipCountLabel(creator.clips.length)}, viewed`
                      : `${creator.displayName}, ${clipCountLabel(creator.clips.length)}`
                  }
                  className="flex min-h-touch w-20 flex-col items-center gap-2"
                >
                  <span
                    className="relative rounded-full p-0.5"
                    style={{
                      background: viewed
                        ? "var(--muted)"
                        : "linear-gradient(135deg, var(--signal), var(--caption) 50%, var(--reply))",
                    }}
                  >
                    <span className="block rounded-full bg-paper p-0.5">
                      <span
                        className={cn(
                          "flex size-14 items-center justify-center overflow-hidden rounded-full text-nav font-semibold",
                          tint.bg,
                          tint.ink,
                        )}
                      >
                        {creator.avatarUrl ? (
                          // Arbitrary https hosts. next/image rejects an unlisted hostname.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={creator.avatarUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          creator.monogram
                        )}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="absolute -right-1 -bottom-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-micro text-surface"
                    >
                      {creator.clips.length}
                    </span>
                  </span>
                  <span className="w-full truncate text-center text-meta-sm text-ink">
                    {creator.displayName}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {openCreator ? (
        <StoryViewer
          creators={creators}
          creator={openCreator}
          clipIndex={clipIndex}
          parent={parent}
          onClose={close}
          onStep={step}
        />
      ) : null}
    </section>
  );
}

function StoryViewer({
  creators,
  creator,
  clipIndex,
  parent,
  onClose,
  onStep,
}: {
  creators: StoryCreator[];
  creator: StoryCreator;
  clipIndex: number;
  parent: string;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  const clip = creator.clips[clipIndex];
  const creatorIndex = creators.findIndex((item) => item.id === creator.id);
  const canGoBack = creatorIndex > 0 || clipIndex > 0;
  const tint = tintClasses(creator.tint);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onStep(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onStep(-1);
      } else if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onStep]);

  if (!clip) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center md:p-6">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close stories"
        className="absolute inset-0 bg-ink md:bg-ink/80"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${creator.displayName} stories`}
        data-story-viewer
        className="relative z-10 flex h-full w-full flex-col bg-video text-surface md:aspect-[9/16] md:h-auto md:max-h-full md:w-full md:max-w-sm md:overflow-hidden md:rounded-hero"
      >
        <div className="flex flex-col gap-3 px-3 pt-3">
          <div
            className="flex gap-1"
            role="group"
            aria-label={`Clip ${clipIndex + 1} of ${creator.clips.length}`}
          >
            {creator.clips.map((item, index) => (
              <span
                key={item.id}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  index <= clipIndex ? "bg-surface" : "bg-surface/30",
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-touch shrink-0 items-center justify-center overflow-hidden rounded-full text-meta font-semibold",
                tint.bg,
                tint.ink,
              )}
            >
              {creator.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={creator.avatarUrl} alt="" className="size-full object-cover" />
              ) : (
                creator.monogram
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-nav text-surface">{creator.displayName}</span>
              <span className="block truncate text-meta text-inverse">@{creator.handle}</span>
              <span className="block truncate text-meta-sm text-inverse">{clip.storyTitle}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              autoFocus
              className="inline-flex size-touch shrink-0 items-center justify-center rounded-full text-nav text-surface"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-video">
          {clip.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clip.thumbnailUrl}
              alt=""
              className="pointer-events-none absolute inset-0 size-full scale-150 object-cover opacity-30 blur-3xl"
            />
          ) : null}
          <div className="relative z-10 flex min-h-0 flex-1 items-center">
            <iframe
              key={`${clip.id}-${parent}`}
              title={clip.title}
              src={storyClipEmbedUrl(clip.sourceVodId, parent)}
              allow="autoplay; fullscreen"
              className="aspect-video w-full border-0"
            />
          </div>
          <div className="relative z-10 flex items-center justify-between px-2">
            <button
              type="button"
              aria-label="Previous clip"
              disabled={!canGoBack}
              onClick={() => onStep(-1)}
              className="inline-flex size-touch items-center justify-center rounded-full bg-surface/20 text-title text-surface disabled:opacity-40"
            >
              <span aria-hidden>‹</span>
            </button>
            <button
              type="button"
              aria-label="Next clip"
              onClick={() => onStep(1)}
              className="inline-flex size-touch items-center justify-center rounded-full bg-surface/20 text-title text-surface"
            >
              <span aria-hidden>›</span>
            </button>
          </div>
        </div>

        <footer className="flex flex-col gap-2 px-4 pt-3 pb-6">
          <p className="line-clamp-2 text-nav text-surface">{clip.title}</p>
          {clip.caption && clip.caption !== clip.title ? (
            <p className="line-clamp-2 text-meta text-inverse">{clip.caption}</p>
          ) : null}
          <p className="text-meta text-inverse" aria-live="polite">
            Clip {clipIndex + 1} of {creator.clips.length}
          </p>
          <div className="flex items-center justify-between gap-3">
            {clip.storySlug ? (
              <Link
                href={`/drama/${clip.storySlug}`}
                className="inline-flex min-h-touch items-center text-meta text-surface underline"
              >
                Full story
              </Link>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => onStep(1)}
              className="inline-flex min-h-touch items-center justify-center rounded-pill bg-surface px-4 text-nav text-ink"
            >
              Next clip →
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
