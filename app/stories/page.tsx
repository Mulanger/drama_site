import { Suspense } from "react";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { StoriesDesk } from "@/components/stories-desk";
import { cacheTags } from "@/lib/data/cache-policy";
import { isSupabaseSource } from "@/lib/data/source-mode";
import { getStoryCreators } from "@/lib/view/stories";

export const metadata = {
  title: "Stories",
};

async function loadStories() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  cacheTag(cacheTags.clips);
  cacheTag(cacheTags.entities);
  return getStoryCreators();
}

async function StoriesBody() {
  const creators = await loadStories();
  return <StoriesDesk creators={creators} />;
}

async function LiveStories() {
  await connection();
  return <StoriesBody />;
}

export default function StoriesPage() {
  if (!isSupabaseSource()) return <StoriesBody />;
  return (
    <Suspense fallback={null}>
      <LiveStories />
    </Suspense>
  );
}
