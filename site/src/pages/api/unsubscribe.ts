import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { unsubscribeByToken } from '../../lib/subscribers';

export const prerender = false;

/**
 * RFC 8058 One-Click Unsubscribe endpoint (List-Unsubscribe-Post).
 */
export const POST: APIRoute = async ({ request, url }) => {
  let token = url.searchParams.get('token') || '';
  if (!token) {
    try {
      const form = await request.formData();
      token = String(form.get('token') || '');
    } catch {
      // Ignore empty body
    }
  }

  if (!token || !env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing unsubscribe token.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const unsub = await unsubscribeByToken(env.DB, token);
  if (!unsub) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid unsubscribe token.' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ ok: true, email: unsub.email }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
