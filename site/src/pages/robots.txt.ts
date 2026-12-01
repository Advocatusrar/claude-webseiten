// robots.txt with the sitemap address of the current build (SITE_URL, BASE_PATH).
// Crawlers only read it at the root of a domain.
//
// Decision of the operator (2026-12-01): focus on visitors. Crawlers that collect content to
// train AI models are blocked. Search engines (Googlebot, Bingbot) and AI search or user agents
// (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot) stay allowed: they
// fall under the group "User-agent: *" because no group of their own names them.
// robots.txt is voluntary and only affects future crawling. The list can be changed later.
// Tokens checked against the providers' documentation on 2026-12-01.
import type { APIRoute } from 'astro';
import { absoluteUrl } from '../lib/url';

/** User-agent tokens of crawlers that collect content for AI model training. */
export const AI_TRAINING_CRAWLERS = [
  'GPTBot', // OpenAI, training (OAI-SearchBot and ChatGPT-User stay allowed)
  'ClaudeBot', // Anthropic, training (Claude-SearchBot and Claude-User stay allowed)
  'Google-Extended', // Google, Gemini training (control token only, Googlebot and Search unaffected)
  'Applebot-Extended', // Apple, training (control token only, Applebot and Search unaffected)
  'CCBot', // Common Crawl
  'meta-externalagent', // Meta, training
] as const;

/** One group per blocked token, then the general group and the sitemap, separated by blank lines. */
export function robotsTxt(sitemapUrl: string): string {
  const blocked = AI_TRAINING_CRAWLERS.map((token) => `User-agent: ${token}\nDisallow: /\n`);
  return `${blocked.join('\n')}\nUser-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}

export const GET: APIRoute = () =>
  new Response(robotsTxt(absoluteUrl('sitemap-index.xml')), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
