import { Suspense } from "react";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { HomeDeskView } from "@/components/home-desk";
import { isServiceRoleKey } from "@/lib/data/anon-key";
import { cacheTags } from "@/lib/data/cache-policy";
import { isHomepageRealtimeEnabled } from "@/lib/data/realtime";
import { isSupabaseSource, supabaseCredentials } from "@/lib/data/source-mode";
import { getHomeDesk } from "@/lib/view/desk";

export const metadata = {
  title: "Latest",
};

async function loadHome() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  return getHomeDesk();
}

async function HomeBody() {
  const desk = await loadHome();
  const live = isHomepageRealtimeEnabled();
  const creds = live ? supabaseCredentials() : null;
  const anonKey = creds && !isServiceRoleKey(creds.anonKey) ? creds.anonKey : "";
  return (
    <HomeDeskView
      desk={desk}
      live={live && anonKey.length > 0}
      supabaseUrl={creds?.url ?? ""}
      supabaseAnonKey={anonKey}
    />
  );
}

async function LiveHome() {
  await connection();
  return HomeBody();
}

export default function HomePage() {
  if (!isSupabaseSource()) return <HomeBody />;
  return (
    <Suspense fallback={null}>
      <LiveHome />
    </Suspense>
  );
}
