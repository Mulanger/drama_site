import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { HubDeskView } from "@/components/hub-desk";
import { cacheTags } from "@/lib/data/cache-policy";
import { getHubDesk } from "@/lib/view/desk";
import { getRepository } from "@/lib/data";

export async function generateStaticParams() {
  const pills = await getRepository().getDramaPills();
  return pills.map((pill) => ({ slug: pill.slug }));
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

export default async function DramaHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const desk = await loadHub(slug);
  if (!desk) notFound();
  return <HubDeskView desk={desk} />;
}
