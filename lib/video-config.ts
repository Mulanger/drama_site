import {
  configuredEmbedParents,
  readVideoSource,
  type EnvLike,
  type VideoSource,
} from "@/lib/video-source";

export type VideoConfig = {
  source: VideoSource;
  /** Configured Twitch parents only. The browser adds its own hostname. */
  parents: string[];
};

/**
 * Server-only read. Dynamic property access so Next does not inline the
 * value into the browser bundle. Prerendered pages capture whatever the
 * build environment had. Leave the variables empty to ship `twitch_embed`.
 */
export function readVideoConfig(env: EnvLike = process.env): VideoConfig {
  return {
    source: readVideoSource(env),
    parents: configuredEmbedParents({
      twitchEmbedParents: env["TWITCH_EMBED_PARENTS"],
      siteUrl: env["SITE_URL"],
      publicSiteUrl: env["NEXT_PUBLIC_SITE_URL"],
    }),
  };
}
