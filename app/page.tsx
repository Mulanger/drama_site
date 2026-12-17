import { HomeDeskView } from "@/components/home-desk";
import { getHomeDesk } from "@/lib/view/desk";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/lib/data/cache-policy";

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
  return <HomeDeskView desk={desk} />;
}
