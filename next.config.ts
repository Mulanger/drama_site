import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "static-cdn.jtvnw.net", pathname: "/**" },
      { protocol: "https", hostname: "**.jtvnw.net", pathname: "/**" },
      { protocol: "https", hostname: "**.twitch.tv", pathname: "/**" },
      { protocol: "https", hostname: "**.twitchcdn.net", pathname: "/**" },
      { protocol: "https", hostname: "**.ytimg.com", pathname: "/**" },
      { protocol: "https", hostname: "img.youtube.com", pathname: "/**" },
      { protocol: "https", hostname: "**.ggpht.com", pathname: "/**" },
      { protocol: "https", hostname: "**.kick.com", pathname: "/**" },
      { protocol: "https", hostname: "**.kickcdn.com", pathname: "/**" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
