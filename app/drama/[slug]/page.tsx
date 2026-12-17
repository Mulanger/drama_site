import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { HubDeskView } from "@/components/hub-desk";
import { cacheTags } from "@/lib/data/cache-policy";
import { dramaSlugParams, emptyStaticParam } from "@/lib/data/static-params";
import { isSupabaseSource } from "@/lib/data/source-mode";
import { getHubDesk } from "@/lib/view/desk";

export async function generateStaticParams() {
  return dramaSlugParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

async function loadHub(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pill(slug));
  return getHubDesk(slug);
}

async function HubBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const desk = await loadHub(slug);
  if (!desk) notFound();
  return <HubDeskView desk={desk} />;
}

async function LiveHub({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  return HubBody({ params });
}

export default async function DramaHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === emptyStaticParam) notFound();
  if (!isSupabaseSource()) return <HubBody params={params} />;
  return (
    <Suspense fallback={null}>
      <LiveHub params={params} />
    </Suspense>
  );
}
