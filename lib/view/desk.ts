import { clipShownAt, FIXTURE_NOW, polls } from "@/lib/data/fixtures";
import { getRepository } from "@/lib/data";
import type {
  Article,
  Clip,
  DramaPill,
  DramaStatus,
  Entity,
  Poll,
  TimelineEvent,
} from "@/lib/data/types";
import { deskNow, formatDeskDate, formatRelative, platformName } from "@/lib/format";

export const correctionsHref = "/corrections";

/** Relative paths and https URLs only. Anything else stays on the corrections page. */
export function correctionsHrefFor(url: string | null | undefined): string {
  if (!url) return correctionsHref;
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("\\") && !url.includes(" ")) {
    return url;
  }
  if (url.startsWith("https://")) return url;
  return correctionsHref;
}

export type PersonView = Entity;

export type VideoView = Clip & {
  person: Entity | null;
  whenLabel: string;
};

export type ArticleView = Article & {
  pill: DramaPill;
  people: Entity[];
  whenLabel: string;
  platformLabel: string;
  videoCount: number;
  eventCount: number;
};

export type PillView = DramaPill & {
  people: Entity[];
  pairLabel: string;
  whenLabel: string;
};

export type TimelineItem = TimelineEvent & {
  latest: boolean;
  clip: VideoView | null;
  article: ArticleView | null;
};

export type DeskChrome = {
  dateLabel: string;
  activeFeuds: number;
  creators: number;
  line: string;
  testData: boolean;
};

export type HomeDesk = {
  chrome: DeskChrome;
  rightNow: PillView[];
  lead: ArticleView | null;
  sideVideo: VideoView | null;
  sideStory: ArticleView | null;
  heat: PillView[];
  videos: VideoView[];
  stories: ArticleView[];
  storySoFar: {
    pill: PillView;
    events: TimelineItem[];
  } | null;
};

export type HubDesk = {
  chrome: DeskChrome;
  pill: PillView;
  paragraphs: string[];
  events: TimelineItem[];
  videos: VideoView[];
  articles: ArticleView[];
  poll: Poll | null;
  related: PillView[];
  quoteCount: number;
};

function peopleFor(
  pillId: string,
  links: { pillId: string; entityId: string }[],
  people: Entity[],
): Entity[] {
  const ids = links.filter((link) => link.pillId === pillId).map((link) => link.entityId);
  return ids.flatMap((id) => people.filter((person) => person.id === id));
}

function pairLabel(group: Entity[], pill: DramaPill): string {
  if (group.length >= 2) {
    return `${group[0]?.displayName} vs ${group[1]?.displayName}`;
  }
  if (group.length === 1) {
    return group[0]?.displayName ?? pill.title;
  }
  return pill.title;
}

function toVideo(clip: Clip, people: Entity[], whenIso: string): VideoView {
  return {
    ...clip,
    person: people.find((person) => person.id === clip.entityId) ?? null,
    whenLabel: formatRelative(whenIso, deskNow()),
  };
}

function shownAtFor(clip: Clip, events: TimelineEvent[]): string {
  const listed = clipShownAt[clip.id];
  if (listed) return listed;
  const match = events.find((event) => event.clipId === clip.id);
  return match?.occurredAt ?? deskNow();
}

export async function getHomeDesk(): Promise<HomeDesk> {
  const repository = getRepository();
  const [pills, articles, people, clips] = await Promise.all([
    repository.getDramaPills(),
    repository.getArticles(),
    repository.getEntities(),
    repository.getClips(),
  ]);
  const links = await Promise.all(pills.map((pill) => repository.getPillEntities(pill.id)));
  const linkRows = pills.flatMap((pill, index) =>
    (links[index] ?? []).map((person) => ({ pillId: pill.id, entityId: person.id })),
  );

  const pillViews: PillView[] = pills.map((pill) => {
    const group = peopleFor(pill.id, linkRows, people);
    return {
      ...pill,
      people: group,
      pairLabel: pairLabel(group, pill),
      whenLabel: formatRelative(pill.lastActivityAt),
    };
  });

  const timelineLists = await Promise.all(pills.map((pill) => repository.getTimeline(pill.id)));
  const eventsByPill = new Map(pills.map((pill, index) => [pill.id, timelineLists[index] ?? []]));
  const allEvents = timelineLists.flat();

  const fallbackPill = pillViews[0];
  const articleViews: ArticleView[] = articles.flatMap((article) => {
    const pill = pillViews.find((item) => item.id === article.pillId) ?? fallbackPill;
    if (!pill) return [];
    const group = pill.people;
    const platform = clips.find((clip) =>
      group.some((person) => person.id === clip.entityId),
    );
    return [
      {
        ...article,
        pill,
        people: group,
        whenLabel: article.publishedAt
          ? formatRelative(article.publishedAt)
          : "Unpublished",
        platformLabel: platform ? platformName(platform.sourcePlatform) : "Desk",
        videoCount: clips.filter((clip) =>
          group.some((person) => person.id === clip.entityId),
        ).length,
        eventCount: eventsByPill.get(article.pillId)?.length ?? 0,
      },
    ];
  });

  const lead =
    articleViews.find((article) => article.slug === "test-article-lead") ??
    articleViews[0] ??
    null;
  const sideStory =
    articleViews.find((article) => article.slug === "test-article-cd") ??
    articleViews.find((article) => article.id !== lead?.id) ??
    null;
  const featured = clips.find((clip) => clip.id === "clip_test_b") ?? clips[0] ?? null;
  const fixtureVideoIds = ["clip_test_a", "clip_test_b", "clip_test_c", "clip_test_e"];
  const fixtureClips = fixtureVideoIds.flatMap((id) => clips.filter((clip) => clip.id === id));
  const railClips = fixtureClips.length > 0 ? fixtureClips : clips.slice(0, 4);
  const rail = railClips.map((clip) => toVideo(clip, people, shownAtFor(clip, allEvents)));

  const leadPill =
    pillViews.find((pill) => pill.id === "pill_test_ab") ??
    pillViews.find((pill) => pill.statusPill !== "ARCHIVED") ??
    null;
  const timeline = leadPill ? eventsByPill.get(leadPill.id) ?? [] : [];
  const events = timeline.map((event, index) => ({
    ...event,
    latest: index === timeline.length - 1,
    clip: null,
    article: null,
  }));

  const active = pills.filter((pill) => pill.statusPill !== "ARCHIVED").length;
  const chrome = chromeFrom(active, people.length, isTestDesk(people));

  const storyOrder = [
    "test-article-e",
    "test-article-f",
    "test-article-gh",
    "test-article-archived",
  ];

  return {
    chrome,
    rightNow: (() => {
      const fixtureRail = pillViews.filter((pill) =>
        ["pill_test_ab", "pill_test_cd", "pill_test_e", "pill_test_gh"].includes(pill.id),
      );
      return fixtureRail.length > 0
        ? fixtureRail
        : pillViews.filter((pill) => pill.statusPill !== "ARCHIVED").slice(0, 4);
    })(),
    lead,
    sideVideo: featured ? toVideo(featured, people, FIXTURE_NOW) : null,
    sideStory,
    heat: pillViews.filter((pill) => pill.statusPill !== "ARCHIVED").slice(0, 5),
    videos: rail,
    stories: (() => {
      const fixtureStories = storyOrder.flatMap((slug) =>
        articleViews.filter((article) => article.slug === slug),
      );
      return fixtureStories.length > 0
        ? fixtureStories
        : articleViews.filter((article) => article.id !== lead?.id).slice(0, 4);
    })(),
    storySoFar: leadPill
      ? { pill: leadPill, events: events.slice(0, 4).map((event, index, all) => ({
          ...event,
          latest: index === all.length - 1,
        })) }
      : null,
  };
}

export async function getHubDesk(slug: string): Promise<HubDesk | null> {
  const repository = getRepository();
  const pill = await repository.getPillBySlug(slug);
  if (!pill) return null;
  const [people, events, articles, clips, allPills] = await Promise.all([
    repository.getPillEntities(pill.id),
    repository.getTimeline(pill.id),
    repository.getArticles(pill.id),
    repository.getClips(pill.id),
    repository.getDramaPills(),
  ]);
  const everyone = await repository.getEntities();
  const view: PillView = {
    ...pill,
    people,
    pairLabel: pairLabel(people, pill),
    whenLabel: formatRelative(pill.lastActivityAt),
  };
  const articleViews: ArticleView[] = articles.map((article) => ({
    ...article,
    pill,
    people,
    whenLabel: article.publishedAt ? formatRelative(article.publishedAt) : "Unpublished",
    platformLabel: "Desk",
    videoCount: clips.length,
    eventCount: events.length,
  }));
  const items: TimelineItem[] = events.map((event, index) => {
    const clip = clips.find((item) => item.id === event.clipId) ?? null;
    const article = articleViews.find((item) => item.id === event.articleId) ?? null;
    return {
      ...event,
      latest: index === events.length - 1,
      clip: clip ? toVideo(clip, everyone, event.occurredAt) : null,
      article,
    };
  });
  const related = allPills
    .filter((item) => item.id !== pill.id && item.statusPill !== "NEW_VIDEO")
    .slice(0, 2)
    .map((item) => ({
      ...item,
      people: [],
      pairLabel: item.title.replace("Test feud: ", "Test "),
      whenLabel: formatRelative(item.lastActivityAt),
    }));

  return {
    chrome: chromeFrom(
      allPills.filter((item) => item.statusPill !== "ARCHIVED").length,
      everyone.length,
      isTestDesk(everyone),
    ),
    pill: view,
    paragraphs: pill.summaryMd.split("\n\n"),
    events: items,
    videos: clips.map((clip) => toVideo(clip, everyone, pill.lastActivityAt)),
    articles: articleViews,
    poll: polls.find((poll) => poll.pillId === pill.id) ?? null,
    related,
    quoteCount: clips.length,
  };
}

export async function getArticleDesk(slug: string): Promise<ArticleView | null> {
  const repository = getRepository();
  const article = await repository.getArticleBySlug(slug);
  if (!article) return null;
  const pill = await repository.getPillBySlug(
    (await repository.getDramaPills()).find((item) => item.id === article.pillId)?.slug ?? "",
  );
  const people = pill ? await repository.getPillEntities(pill.id) : [];
  return {
    ...article,
    pill: pill ?? {
      ...article,
      id: article.pillId,
      slug: "",
      title: article.title,
      statusPill: "ARCHIVED" as DramaStatus,
      summaryMd: "",
      heatScore: 0,
      embedding: null,
      lastActivityAt: article.publishedAt ?? FIXTURE_NOW,
      dek: article.dek,
      heatLabel: "",
      startedAt: article.publishedAt ?? FIXTURE_NOW,
    },
    people,
    whenLabel: article.publishedAt ? formatRelative(article.publishedAt) : "Unpublished",
    platformLabel: "Desk",
    videoCount: 0,
    eventCount: 0,
  };
}

export async function getVideoDesk(id: string): Promise<VideoView | null> {
  const clips = await getRepository().getClips();
  const clip = clips.find((item) => item.id === id);
  if (!clip) return null;
  const people = await getRepository().getEntities();
  return toVideo(clip, people, clipShownAt[clip.id] ?? deskNow());
}

export async function getDeskChrome(): Promise<DeskChrome> {
  const repository = getRepository();
  const [pills, people] = await Promise.all([
    repository.getDramaPills(),
    repository.getEntities(),
  ]);
  return chromeFrom(
    pills.filter((pill) => pill.statusPill !== "ARCHIVED").length,
    people.length,
    isTestDesk(people),
  );
}

function chromeFrom(
  activeFeuds: number,
  creators: number,
  testCopy: boolean,
): DeskChrome {
  return {
    dateLabel: formatDeskDate(deskNow()),
    activeFeuds,
    creators,
    testData: testCopy,
    line: testCopy
      ? `${activeFeuds} test feuds on the desk · ${creators} test creators`
      : `${activeFeuds} ${activeFeuds === 1 ? "feud" : "feuds"} on the desk · ${creators} ${creators === 1 ? "creator" : "creators"}`,
  };
}

function isTestDesk(people: { isTestData: boolean }[]): boolean {
  return people.length > 0 && people.every((person) => person.isTestData);
}
