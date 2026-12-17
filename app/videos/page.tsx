import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { VideoFrame } from "@/components/video-frame";
import { cacheTags } from "@/lib/data/cache-policy";
import { isSupabaseSource } from "@/lib/data/source-mode";
import { getHomeDesk } from "@/lib/view/desk";

export const metadata: Metadata = { title: "Videos" };

async function loadVideos() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.clips);
  return getHomeDesk();
}

async function VideosBody() {
  const desk = await loadVideos();
  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-6 px-page-mobile py-10 md:px-page">
      <h1 className="text-section">Videos</h1>
      <p className="max-w-2xl text-body text-copy">
        Each frame names the platform. Twitch clips stay clips. Twitch VODs include the timestamp.
      </p>
      <div className="grid gap-5 md:grid-cols-3">
        {desk.videos.map((video) => (
          <VideoFrame key={video.id} video={video} href={`/videos/${video.id}`} showMeta />
        ))}
      </div>
    </div>
  );
}

async function LiveVideos() {
  await connection();
  return VideosBody();
}

export default function VideosPage() {
  if (!isSupabaseSource()) return <VideosBody />;
  return (
    <Suspense fallback={null}>
      <LiveVideos />
    </Suspense>
  );
}
