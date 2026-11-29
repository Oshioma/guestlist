// Refreshing the cached logged-out pages (app/cached) when something changes.
//
// Those pages refresh on their own every few minutes, which is fine for a
// crawler. When an admin edits or deletes a night, though, the change should
// show for everybody straight away, not ten minutes later.

import { revalidatePath } from 'next/cache';
import { queryOne } from './db';

export async function refreshCachedEvent(eventId: string, knownSlug?: string | null) {
  try {
    const slug = knownSlug ?? (await queryOne<{ slug: string | null }>(
      'select slug from events where id = $1', [eventId]))?.slug;
    // Both addresses: the cache entry can be keyed on the public address the
    // visitor asked for or on the cached route it was rewritten to.
    if (slug) { revalidatePath(`/events/${slug}`); revalidatePath(`/cached/events/${slug}`); }
  } catch { /* the page refreshes itself within ten minutes anyway */ }
}
