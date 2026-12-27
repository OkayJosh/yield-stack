import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getSubscriberCounts, type SubscriberRow } from '../../../lib/subscribers';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  const expected = env.ADMIN_API_KEY?.trim();
  const auth = request.headers.get('authorization') || '';
  if (!expected || auth !== `Bearer ${expected}`) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const format = (url.searchParams.get('format') || 'json').toLowerCase();
  const counts = await getSubscriberCounts(env.DB);

  if (format === 'csv') {
    const { results } = await env.DB.prepare(
      'SELECT email, name, status, preferred_mode, source, created_at, confirmed_at FROM subscribers ORDER BY id ASC',
    ).all<SubscriberRow>();
    const header = 'email,name,status,preferred_mode,source,created_at,confirmed_at';
    const lines = (results || []).map((r) =>
      [r.email, r.name, r.status, r.preferred_mode, r.source, r.created_at, r.confirmed_at || '']
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(','),
    );
    return new Response([header, ...lines].join('\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="yield-stack-subscribers.csv"',
      },
    });
  }

  return new Response(JSON.stringify({ ok: true, counts }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
