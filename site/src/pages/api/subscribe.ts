import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { buildConfirmEmail, getSiteUrl, sendEmail } from '../../lib/email';
import { isValidEmail, upsertPendingSubscriber } from '../../lib/subscribers';

export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
  const contentType = request.headers.get('content-type') || '';
  let email = '';
  let name = '';
  let preferredMode: 'technical' | 'plain' = 'technical';
  let honeypot = '';
  let source = 'website';

  try {
    if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>;
      email = String(body.email || '');
      name = String(body.name || '');
      preferredMode = body.preferredMode === 'plain' ? 'plain' : 'technical';
      honeypot = String(body.company_website || '');
      source = String(body.source || 'website').slice(0, 64);
    } else {
      const form = await request.formData();
      email = String(form.get('email') || '');
      name = String(form.get('name') || '');
      preferredMode = form.get('preferredMode') === 'plain' ? 'plain' : 'technical';
      honeypot = String(form.get('company_website') || '');
      source = String(form.get('source') || 'website').slice(0, 64);
    }
  } catch {
    return json({ ok: false, error: 'Invalid request payload.' }, 400);
  }

  // Silent honeypot drop for bots
  if (honeypot.trim().length > 0) {
    return json({
      ok: true,
      message: 'Check your inbox to confirm your subscription.',
    });
  }

  if (!isValidEmail(email)) {
    return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  }

  if (!env.DB) {
    return json(
      { ok: false, error: 'Database binding (DB) is not configured on this worker.' },
      500,
    );
  }

  try {
    const { subscriber, alreadyActive } = await upsertPendingSubscriber(env.DB, {
      email,
      name,
      preferredMode,
      source,
    });

    if (alreadyActive) {
      return json({
        ok: true,
        alreadyActive: true,
        message: 'You are already subscribed to The Yield Stack. Your reading preference has been saved.',
      });
    }

    const siteUrl = getSiteUrl(env, url.origin);
    const confirmUrl = `${siteUrl}/confirm?token=${encodeURIComponent(subscriber.confirm_token)}`;
    const mail = buildConfirmEmail({ siteUrl, confirmUrl, preferredMode });

    const delivery = await sendEmail(env, {
      to: subscriber.email,
      toName: subscriber.name || undefined,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });

    if (!delivery.ok) {
      console.error('[api/subscribe] Email delivery error:', delivery.error);
      return json(
        {
          ok: false,
          error:
            'Your address was saved, but we could not send the confirmation email right now. Please try again shortly.',
        },
        502,
      );
    }

    return json({
      ok: true,
      message: 'Check your inbox and click the confirmation link to activate your briefings.',
    });
  } catch (err) {
    console.error('[api/subscribe] Unexpected error:', err);
    return json({ ok: false, error: 'Unable to process subscription right now.' }, 500);
  }
};

function json(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
