# app/cached — the logged-out copy of the public pages

Most requests to Guestlist's public pages come from people (and crawlers) who
are not signed in. For them, an event or venue page is the same every time,
so rendering it afresh on each request was pure cost.

`next.config.mjs` rewrites those requests — **only when there is no
`gl_session` cookie** — to the matching route in this folder. The browser's
address does not change. Each route here re-exports the real page with:

- `dynamic = 'force-static'`: rendered with no cookies, headers or `?query`,
  i.e. exactly as a logged-out visitor sees it;
- `revalidate`: kept at the edge and refreshed in the background
  (events and places 10 min, venues/artists/promoters 30 min, the rest 1 h).

Signed-in members never match the rewrite and get the live page as before.

## Rules for pages served from here

- Nothing request-specific may happen **during render**: no counting views,
  no reading `?src=`. Do it in the browser instead (see `TrackView`,
  `TicketsLink`, `CountArticleView`).
- To show an admin change straight away, call `revalidatePath('/cached/…')`
  (see `lib/cachedPages.ts`).
- Adding a public page family: add a wrapper here **and** a rewrite in
  `next.config.mjs`.
