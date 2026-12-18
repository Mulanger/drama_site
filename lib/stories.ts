import { isRemoteThumbnail } from "@/lib/poster";
import type { Clip, CreatorTint, DramaPill, Entity } from "@/lib/data/types";
import { normalizeHostname } from "@/lib/video-source";

/**
 * One clip inside a creator's story, safe to send to the browser.
 * Rendered MP4 URLs stay on the server.
 */
export type StoryClip = {
  id: string;
  title: string;
  caption: string;
  thumbnailUrl: string | null;
  sourceVodId: string;
  storySlug: string | null;
  storyTitle: string;
};

export type StoryCreator = {
  id: string;
  displayName: string;
  handle: string;
  monogram: string;
  tint: CreatorTint;
  avatarUrl: string | null;
  clips: StoryClip[];
};

/**
 * Twitch clip embed. `parent` is the page hostname (`window.location.hostname`
 * on the client) so the same URL works on the live host, localhost, and previews.
 */
export function storyClipEmbedUrl(sourceVodId: string, hostname: string): string {
  const parent = normalizeHostname(hostname) ?? "localhost";
  const params = new URLSearchParams();
  params.set("clip", sourceVodId.trim());
  params.set("parent", parent);
  params.set("autoplay", "true");
  params.set("muted", "true");
  return `https://clips.twitch.tv/embed?${params.toString()}`;
}

function handleFor(entity: Entity): string {
  const raw =
    entity.twitchHandles.find((item) => item.trim()) ??
    entity.kickHandles.find((item) => item.trim()) ??
    entity.xHandles.find((item) => item.trim()) ??
    entity.displayName;
  return raw.trim().replace(/^@+/, "");
}

function httpsUrl(value: string | null | undefined): string | null {
  if (!isRemoteThumbnail(value)) return null;
  return value.trim();
}

/**
 * Creators who currently have at least one clip, in display-name order.
 * `excludeTestData` drops `is_test_data` rows (live Supabase). Fixture mode
 * leaves it false so the seeded graph still renders.
 */
export function groupStoriesByCreator(input: {
  clips: Clip[];
  entities: Entity[];
  pills: DramaPill[];
  excludeTestData: boolean;
}): StoryCreator[] {
  const entitiesById = new Map(input.entities.map((entity) => [entity.id, entity]));
  const pillsById = new Map(input.pills.map((pill) => [pill.id, pill]));
  const grouped = new Map<string, StoryClip[]>();

  for (const clip of input.clips) {
    if (input.excludeTestData && clip.isTestData) continue;
    const entity = entitiesById.get(clip.entityId);
    if (!entity) continue;
    if (input.excludeTestData && entity.isTestData) continue;
    const pill = clip.pillId ? (pillsById.get(clip.pillId) ?? null) : null;
    if (pill && input.excludeTestData && pill.isTestData) continue;

    const story: StoryClip = {
      id: clip.id,
      title: clip.title,
      caption: clip.caption,
      thumbnailUrl: httpsUrl(clip.thumbnailUrl),
      sourceVodId: clip.sourceVodId,
      storySlug: pill?.slug ?? null,
      storyTitle: pill?.title ?? clip.title,
    };
    const list = grouped.get(entity.id);
    if (list) list.push(story);
    else grouped.set(entity.id, [story]);
  }

  const creators: StoryCreator[] = [];
  for (const [id, clips] of grouped) {
    const entity = entitiesById.get(id);
    if (!entity || clips.length === 0) continue;
    creators.push({
      id: entity.id,
      displayName: entity.displayName,
      handle: handleFor(entity),
      monogram: entity.monogram,
      tint: entity.tint,
      avatarUrl: httpsUrl(entity.cutoutPngUrl),
      clips,
    });
  }

  creators.sort((left, right) => {
    const byName = left.displayName.localeCompare(right.displayName, "en", {
      sensitivity: "base",
    });
    if (byName !== 0) return byName;
    return left.id.localeCompare(right.id);
  });
  return creators;
}
