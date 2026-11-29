'use client';

// One read of a published article, counted from the browser.
//
// The cached logged-out copy of an article (app/cached) is rendered once for
// everybody, so it cannot count anybody while it renders. This reports the
// read when the page is actually opened; the server still applies every rule
// in recordArticleView (not the writer, not a bot, once per half hour each).

import { useEffect } from 'react';

export function CountArticleView({ articleId }: { articleId: string }) {
  useEffect(() => {
    fetch(`/api/articles/${articleId}/view`, { method: 'POST', keepalive: true }).catch(() => {});
  }, [articleId]);
  return null;
}
