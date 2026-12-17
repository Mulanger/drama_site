import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { getRepository } from "@/lib/data";
import { cacheTags } from "@/lib/data/cache-policy";
import { isSupabaseSource } from "@/lib/data/source-mode";

export const metadata: Metadata = { title: "Archive" };

async function loadArchived() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  const pills = await getRepository().getDramaPills();
  return pills.filter((pill) => pill.statusPill === "ARCHIVED");
}

async function ArchiveBody() {
  const archived = await loadArchived();
  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-page-mobile py-10 md:px-page">
      <h1 className="text-section">Archive</h1>
      <p className="text-body text-copy">Closed stories stay on the desk.</p>
      <ul className="flex flex-col gap-3">
        {archived.map((pill) => (
          <li key={pill.id}>
            <Link href={`/drama/${pill.slug}`} className="text-title hover:text-signal">
              {pill.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function LiveArchive() {
  await connection();
  return ArchiveBody();
}

export default function ArchivePage() {
  if (!isSupabaseSource()) return <ArchiveBody />;
  return (
    <Suspense fallback={null}>
      <LiveArchive />
    </Suspense>
  );
}
