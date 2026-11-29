// POST /api/articles/:id/view — a read of a published article, reported by the
// browser (components/balance/CountArticleView). Used by the cached logged-out
// article pages, which cannot count a read while they render.
//
// Always answers 204: whether the read counted (dedupe, bots, the writer) is
// the server's business, and a page has nothing useful to do with the answer.

import { NextRequest, NextResponse } from 'next/server';
import { getCurrentMember } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { recordArticleView } from '@/lib/articles';
import { requestIp } from '@/lib/botCheck';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse(null, { status: 204 });
  try {
    const article = await queryOne<{ id: string; author_id: string }>(
      `select id, author_id from articles where id = $1 and status = 'published'`, [id]);
    if (article) {
      const member = await getCurrentMember().catch(() => null);
      await recordArticleView(article, {
        memberId: member?.id ?? null,
        ip: requestIp(req.headers),
        userAgent: req.headers.get('user-agent'),
      });
    }
  } catch { /* a view that fails to count is not worth an error page */ }
  return new NextResponse(null, { status: 204 });
}
