import { HomeDeskView } from "@/components/home-desk";
import { cacheTags } from "@/lib/data/cache-policy";
import { isHomepageRealtimeEnabled } from "@/lib/data/realtime";
import { getHomeDesk } from "@/lib/view/desk";
import { cacheLife, cacheTag } from "next/cache";

export const metadata = {
  title: "Latest",
};

async function loadHome() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  return getHomeDesk();
}

export default async function HomePage() {
  const desk = await loadHome();
  return <HomeDeskView desk={desk} live={isHomepageRealtimeEnabled()} />;
}
