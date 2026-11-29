// What a crawler may read, and where the list of it is.
//
// Everything public is open. What is closed is closed because it is somebody's
// account, an admin desk, or a one-time link — not because we are hiding it:
//
//   /api        machine endpoints, nothing to read
//   /cached     the logged-out copies of public pages (see app/cached) — the
//               real addresses already serve them, so these are duplicates
//   /admin      the desk
//   /you        somebody's own account
//   /promoter   a promoter's own dashboard
//   /d/         door tokens — single-use entry links that must never be indexed
//   /notifications, /clubmessenger  signed-in surfaces that redirect to login
//
// Search parameters are excluded too. An event is shared with ?src= on it from
// every button on the site, and each of those looks like a separate page to a
// crawler; the canonical in lib/seo handles it properly, and this stops the
// crawl being spent finding out.

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// AI CRAWLERS ARE KEPT OUT ENTIRELY.
//
// In November 2026, 99% of the requests to guestlist.net were bots, and most
// of those were AI crawlers gathering training data — ClaudeBot alone made a
// million requests a day — which is most of what the Vercel bill was paying
// for. They bring no visitors. Each of these honours robots.txt, so listing
// it here stops it asking at all; the Vercel firewall denies the rest.
//
// Not blocked, on purpose: Googlebot and Bingbot (search), and the assistants
// that fetch a page because a person asked about a night (ChatGPT-User,
// Claude-User, Perplexity-User) — those are how people find us.
const AI_CRAWLERS = [
  'ClaudeBot', 'anthropic-ai', 'GPTBot', 'PerplexityBot', 'CCBot',
  'Google-Extended', 'Applebot-Extended', 'Bytespider', 'meta-externalagent',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/', '/cached/', '/admin', '/you', '/promoter', '/d/',
        '/notifications', '/clubmessenger',
        '/login', '/signup', '/verify', '/reset', '/forgot',
        '/*?src=', '/*?days=', '/*?who=',
      ],
    }, {
      userAgent: AI_CRAWLERS,
      disallow: '/',
    }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
