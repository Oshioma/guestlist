'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { track } from '@/lib/track';

// `src` is the share tag (?src=) the server read. A cached page (app/cached)
// is rendered without the query string, so when the server had none it is
// read from the address bar instead.
//
// `checkAdmin` is false for a logged-out render: nobody without a session can
// be an admin, and asking the server on every event view of every visitor was
// one function call per page view for nothing.
export function srcFromAddress(): string | null {
  try { return new URLSearchParams(window.location.search).get('src')?.slice(0, 40) || null; }
  catch { return null; }
}

export function TrackView({ eventId, src, checkAdmin = true }: {
  eventId: string; src?: string | null; checkAdmin?: boolean;
}) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const from = src || srcFromAddress();
    track('event_viewed', { eventId, ...(from ? { src: from } : {}) });
  }, [eventId, src]);

  useEffect(() => {
    if (!checkAdmin) return;
    let active = true;
    fetch('/api/admin/session', { cache: 'no-store' })
      .then((res) => active && setIsAdmin(res.ok))
      .catch(() => {});
    return () => { active = false; };
  }, [checkAdmin]);

  async function deleteEvent() {
    if (deleting) return;
    const confirmed = window.confirm('Delete this event permanently? This cannot be undone.');
    if (!confirmed) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/events/${eventId}`, { method: 'DELETE' });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        window.alert(body.error ?? 'Could not delete event');
        return;
      }
      router.push('/events');
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  if (!isAdmin) return null;

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 0 10px' }}>
      <button
        type="button"
        onClick={deleteEvent}
        disabled={deleting}
        style={{
          border: '1px solid #b42318',
          color: '#b42318',
          background: 'transparent',
          borderRadius: 999,
          padding: '8px 13px',
          fontSize: 11,
          fontWeight: 750,
          cursor: deleting ? 'wait' : 'pointer',
        }}
      >
        {deleting ? 'Deleting…' : 'Delete event'}
      </button>
    </div>
  );
}
