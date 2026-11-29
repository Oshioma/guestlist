'use client';

// "GET TICKETS" — the /out/<id> link that carries the share tag along.
//
// The server used to write ?src= into the href. A cached event page
// (app/cached) is rendered once for every logged-out visitor, without the
// query string, so the tag is read from the address bar at the moment of the
// click instead. Clicks still go through /out/<id> to be counted, and still
// open in a new tab (see components/OutboundLink).

import type { ReactNode } from 'react';
import { OutboundLink } from '@/components/OutboundLink';
import { srcFromAddress } from '@/components/TrackView';

export function TicketsLink({ eventId, src, className, children }: {
  eventId: string; src?: string | null; className?: string; children: ReactNode;
}) {
  const base = `/out/${eventId}`;
  const withSrc = (s: string | null) => (s ? `${base}?src=${encodeURIComponent(s)}` : base);
  return (
    <OutboundLink
      className={className}
      href={withSrc(src ?? null)}
      onClick={(e) => {
        if (src) return;
        const from = srcFromAddress();
        if (from) e.currentTarget.href = withSrc(from);
      }}
    >
      {children}
    </OutboundLink>
  );
}
