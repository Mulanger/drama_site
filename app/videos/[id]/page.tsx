import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { VideoFrame } from "@/components/video-frame";
import { getRepository } from "@/lib/data";
import { cacheTags } from "@/lib/data/cache-policy";
import { clipShownAt } from "@/lib/data/fixtures";
import { deskNow, formatDuration, formatRelative, platformChip } from "@/lib/format";

export const metadata: Metadata = { title: "Video" };

export async function generateStaticParams() {
  const clips = await getRepository().getClips();
  return clips.map((clip) => ({ id: clip.id }));
}

async function loadVideo(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.clips);
  const repository = getRepository();
  const clips = await repository.getClips();
  const clip = clips.find((item) => item.id === id);
  if (!clip) return null;
  const people = await repository.getEntities();
  return { clip, people };
}

export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const loaded = await loadVideo(id);
  if (!loaded) notFound();
  const { clip, people } = loaded;
  const whenIso = clipShownAt[clip.id] ?? deskNow();
  const video = {
    ...clip,
    person: people.find((person) => person.id === clip.entityId) ?? null,
    whenLabel: formatRelative(whenIso, deskNow()),
  };

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-page-mobile py-10 md:px-page">
      <p className="text-label text-signal">{clip.live ? "Live" : "Video"}</p>
      <h1 className="text-headline">{clip.title}</h1>
      <p className="text-meta text-quiet">
        {platformChip(clip.sourcePlatform, clip.vodOffsetSec, clip.live, clip.sourceVodId)} · {formatDuration(clip.durationSec)} · {video.whenLabel}
      </p>
      <VideoFrame video={video} />
      <p className="text-body text-copy">{clip.transcriptJson.text}</p>
      <Link href="/" className="text-nav underline">
        Back to latest
      </Link>
    </article>
  );
}
