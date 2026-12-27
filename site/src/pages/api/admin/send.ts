import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getEditionById } from '../../../lib/content';
import { buildEditionEmail, getSiteUrl, sendEmail } from '../../../lib/email';
import {
  getActiveSubscribers,
  getDeliveredSubscriberIds,
  recordBroadcast,
  recordDelivery,
} from '../../../lib/subscribers';

export const prerender = false;

function isAuthorized(request: Request): boolean {
  const expected = env.ADMIN_API_KEY?.trim();
  if (!expected) return false;
  const auth = request.headers.get('authorization') || '';
  return auth === `Bearer ${expected}`;
}

export const POST: APIRoute = async ({ request, url }) => {
  if (!isAuthorized(request)) {
    return json({ ok: false, error: 'Unauthorized. Provide Authorization: Bearer <ADMIN_API_KEY>.' }, 401);
  }

  let body: {
    editionId?: string;
    mode?: 'technical' | 'plain' | 'preference';
    dryRun?: boolean;
    testEmail?: string;
    limit?: number;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ ok: false, error: 'Invalid JSON body.' }, 400);
  }

  const editionId = (body.editionId || '').trim().toUpperCase();
  if (!editionId) {
    return json({ ok: false, error: 'editionId is required (e.g. "YS-17").' }, 400);
  }

  const edition = getEditionById(editionId);
  if (!edition || !edition.hasWebEdition || !edition.technical) {
    return json(
      { ok: false, error: `Edition "${editionId}" does not have a published web article in articles/.` },
      404,
    );
  }

  const siteUrl = getSiteUrl(env, url.origin);
  const requestedMode = body.mode || 'preference';

  // Single test email mode (never touches delivery_log)
  if (body.testEmail) {
    const resolvedMode: 'technical' | 'plain' =
      requestedMode === 'plain' && edition.hasPlainEdition ? 'plain' : 'technical';
    const mail = buildEditionEmail({
      siteUrl,
      edition,
      mode: resolvedMode,
      unsubscribeUrl: `${siteUrl}/unsubscribe?token=test-preview`,
    });

    if (body.dryRun) {
      return json({
        ok: true,
        dryRun: true,
        testEmail: body.testEmail,
        editionId: edition.editionId,
        mode: resolvedMode,
        subject: mail.subject,
      });
    }

    const res = await sendEmail(env, {
      to: body.testEmail,
      subject: `[TEST] ${mail.subject}`,
      html: mail.html,
      text: mail.text,
      unsubscribeUrl: `${siteUrl}/unsubscribe?token=test-preview`,
    });
    return json({ ok: res.ok, testEmail: body.testEmail, result: res }, res.ok ? 200 : 502);
  }

  if (!env.DB) {
    return json({ ok: false, error: 'D1 database binding (DB) is missing.' }, 500);
  }

  const activeSubscribers = await getActiveSubscribers(env.DB);
  const alreadyDelivered = await getDeliveredSubscriberIds(env.DB, edition.editionId);
  const pendingTargets = activeSubscribers.filter((s) => !alreadyDelivered.has(s.id));
  const batchLimit = Math.max(1, Math.min(Number(body.limit || 200), 500));
  const batch = pendingTargets.slice(0, batchLimit);

  if (body.dryRun) {
    return json({
      ok: true,
      dryRun: true,
      editionId: edition.editionId,
      title: edition.title,
      activeSubscribers: activeSubscribers.length,
      alreadyDelivered: alreadyDelivered.size,
      remainingToSend: pendingTargets.length,
      wouldSendNow: batch.length,
    });
  }

  let sentCount = 0;
  let failedCount = 0;
  const failures: Array<{ email: string; error: string }> = [];

  for (const sub of batch) {
    const mode: 'technical' | 'plain' =
      requestedMode === 'plain'
        ? edition.hasPlainEdition
          ? 'plain'
          : 'technical'
        : requestedMode === 'technical'
          ? 'technical'
          : sub.preferred_mode === 'plain' && edition.hasPlainEdition
            ? 'plain'
            : 'technical';

    const unsubscribeUrl = `${siteUrl}/unsubscribe?token=${encodeURIComponent(sub.unsubscribe_token)}`;
    const mail = buildEditionEmail({
      siteUrl,
      edition,
      mode,
      unsubscribeUrl,
    });

    const result = await sendEmail(env, {
      to: sub.email,
      toName: sub.name || undefined,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      unsubscribeUrl,
    });

    if (result.ok) {
      sentCount += 1;
      await recordDelivery(env.DB, {
        editionId: edition.editionId,
        subscriberId: sub.id,
        email: sub.email,
        status: 'sent',
        providerMessageId: result.messageId,
      });
    } else {
      failedCount += 1;
      failures.push({ email: sub.email, error: result.error || 'Unknown error' });
      await recordDelivery(env.DB, {
        editionId: edition.editionId,
        subscriberId: sub.id,
        email: sub.email,
        status: 'failed',
        error: result.error,
      });
    }
  }

  if (batch.length > 0) {
    await recordBroadcast(env.DB, {
      editionId: edition.editionId,
      mode: requestedMode === 'plain' ? 'plain' : 'technical',
      subject: `${edition.editionId}: ${edition.title}`,
      sentCount,
      failedCount,
    });
  }

  return json({
    ok: failedCount === 0,
    editionId: edition.editionId,
    sentCount,
    failedCount,
    remainingAfterBatch: Math.max(0, pendingTargets.length - batch.length),
    failures,
  });
};

function json(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
