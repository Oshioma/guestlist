import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// ── LOGGED-OUT VISITORS GET THE CACHED PAGE ──────────────────────────────────
//
// Nearly all of the traffic to the public pages — every crawler, every link
// preview, everybody who has not signed in — carries no session cookie, and
// for those people an event, venue or article page is the same page every
// time. Rendering it afresh on every request is what the Vercel bill was
// made of (over 100M function invocations a month).
//
// So when there is no gl_session cookie, the router quietly serves the page
// from app/cached/…, which re-exports the very same page rendered as a
// logged-out visitor and cached at the edge (see app/cached/README.md). The
// address in the browser does not change. These rules run in Vercel's router,
// not in a function, so a cached hit costs no invocation at all.
//
// Signed-in members carry gl_session and never match: they get the live page
// exactly as before — their saves, RSVPs, friends here tonight and so on.

const NO_SESSION = [{ type: 'cookie', key: 'gl_session' }];

// /:place is the top-level city/country page, so it must not swallow any other
// top-level route. Every folder in app/ is excluded by name (read at build
// time, so a new section can never be shadowed), and anything with a dot in it
// is a file (robots.txt, sitemap.xml, icon.png …) and is left alone too.
const appDir = fileURLToPath(new URL('./app', import.meta.url));
const topLevel = readdirSync(appDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('[') && !d.name.startsWith('('))
  .map((d) => d.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const placeSlug = `((?!(?:${topLevel.join('|')})$)[^/.]+)`;

const cachedRoutes = [
  // Sub-pages that share a prefix with a [slug] are excluded so that
  // /events/past still reaches /events/past.
  { source: '/events/:slug((?!past$|submit$)[^/]+)', destination: '/cached/events/:slug' },
  { source: '/venues/:slug', destination: '/cached/venues/:slug' },
  { source: '/artists/:slug', destination: '/cached/artists/:slug' },
  { source: '/promoters/:slug', destination: '/cached/promoters/:slug' },
  { source: '/balance/:slug((?!write$|tag$)[^/]+)', destination: '/cached/balance/:slug' },
  { source: '/archive/events/:slug', destination: '/cached/archive/events/:slug' },
  { source: '/archive/clubs/:slug', destination: '/cached/archive/clubs/:slug' },
  { source: '/archive/flyers/:id', destination: '/cached/archive/flyers/:id' },
  { source: '/market/:slug((?!apply$|claims$)[^/]+)', destination: '/cached/market/:slug' },
  { source: `/:place${placeSlug}`, destination: '/cached/place/:place' },
].map((r) => ({ ...r, missing: NO_SESSION }));

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Event imagery is served locally in development; remote patterns are
    // added per-source as importers come online.
    remotePatterns: [],
  },
  async rewrites() {
    // beforeFiles: decided before the filesystem routes, so the cached copy
    // wins over the live page for a visitor with no session.
    return { beforeFiles: cachedRoutes, afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
