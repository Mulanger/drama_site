import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { getRepository } from "@/lib/data";
import { cacheTags } from "@/lib/data/cache-policy";

export const metadata: Metadata = { title: "Archive" };

async function loadArchived() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  const pills = await getRepository().getDramaPills();
  return pills.filter((pill) => pill.statusPill === "ARCHIVED");
}

export default async function ArchivePage() {
  const archived = await loadArchived();
  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-page-mobile py-10 md:px-page">
      <h1 className="text-section">Archive</h1>
      <p className="text-body text-copy">Closed test stories stay on the desk.</p>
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
