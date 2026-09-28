import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/lib/site";

// Search engines and the crawlers behind AI answers (ChatGPT, Claude, Perplexity, Gemini, Apple, Copilot) are named
// so the welcome is explicit; "*" already lets everyone else in.
const answerEngines = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "DuckDuckBot", "CCBot"];
export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: [{ userAgent: "*", allow: "/" }, { userAgent: answerEngines, allow: "/" }], sitemap: `${siteUrl}/sitemap.xml`, host: siteUrl };
}
