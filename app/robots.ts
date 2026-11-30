import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Crawlers that bring no visitors: model-training collectors and commercial
// SEO scrapers. Search engines and AI search assistants are not listed.
const UNWANTED_CRAWLERS = [
  "GPTBot",
  "CCBot",
  "ClaudeBot",
  "anthropic-ai",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
  "FacebookBot",
  "Diffbot",
  "Omgilibot",
  "ImagesiftBot",
  "cohere-ai",
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "DataForSeoBot",
  "BLEXBot",
  "PetalBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/media/"],
        // Private consoles and APIs have nothing to index.
        disallow: ["/admin", "/account", "/api/"],
      },
      { userAgent: UNWANTED_CRAWLERS, disallow: "/" },
    ],
    sitemap: `${site.domain}/sitemap.xml`,
  };
}