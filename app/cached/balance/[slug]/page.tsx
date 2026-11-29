// The logged-out, cached copy of /balance/[slug] — see app/cached/README.md.
// Same page, rendered with no visitor (no cookies, no headers, no ?query),
// kept at the edge and refreshed in the background every 60 minutes.
export { default, generateMetadata } from '@/app/balance/[slug]/page';

export const dynamic = 'force-static';
export const revalidate = 3600;
// Nothing is built ahead of time: each page is rendered the first time it is
// asked for, then served from the cache.
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
