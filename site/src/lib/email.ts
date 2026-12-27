import type { Env } from 'cloudflare:workers';
import type { Edition } from './content';
import { formatDate } from './content';

export interface EmailPayload {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text?: string;
  unsubscribeUrl?: string;
}

export interface EmailResult {
  ok: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeZeptoToken(raw: string): string {
  const trimmed = raw.trim();
  if (/^Zoho-enczapikey\s+/i.test(trimmed)) return trimmed;
  return `Zoho-enczapikey ${trimmed}`;
}

export function getSiteUrl(env: Env, fallbackOrigin?: string): string {
  if (fallbackOrigin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(fallbackOrigin)) {
    return fallbackOrigin.replace(/\/$/, '');
  }
  const configured = env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  return (fallbackOrigin || 'https://yieldstack.workers.dev').replace(/\/$/, '');
}

export async function sendEmail(env: Env, payload: EmailPayload): Promise<EmailResult> {
  const provider = (env.EMAIL_PROVIDER || 'zeptomail').toLowerCase();
  const fromEmail = env.ZEPTOMAIL_FROM_EMAIL || 'newsletter@yieldstack.example';
  const fromName = env.ZEPTOMAIL_FROM_NAME || 'Joshua Olatunji | The Yield Stack';

  if (provider === 'console') {
    console.log('\n========== [EMAIL: CONSOLE MODE] ==========');
    console.log(`From:    ${fromName} <${fromEmail}>`);
    console.log(`To:      ${payload.toName ? `${payload.toName} <${payload.to}>` : payload.to}`);
    console.log(`Subject: ${payload.subject}`);
    if (payload.unsubscribeUrl) console.log(`Unsub:   ${payload.unsubscribeUrl}`);
    if (payload.text) console.log(`Text:\n${payload.text}`);
    console.log('===========================================\n');
    return {
      ok: true,
      provider: 'console',
      messageId: `console-${crypto.randomUUID()}`,
    };
  }

  const token = env.ZEPTOMAIL_TOKEN?.trim();
  if (!token) {
    return {
      ok: false,
      provider: 'zeptomail',
      error: 'ZEPTOMAIL_TOKEN secret is not configured in Cloudflare Workers.',
    };
  }

  const apiUrl = (env.ZEPTOMAIL_API_URL || 'https://api.zeptomail.com/v1.1/email').trim();
  const body: Record<string, unknown> = {
    from: {
      address: fromEmail,
      name: fromName,
    },
    to: [
      {
        email_address: {
          address: payload.to,
          name: payload.toName || payload.to.split('@')[0],
        },
      },
    ],
    subject: payload.subject,
    htmlbody: payload.html,
  };

  if (payload.text) {
    body.textbody = payload.text;
  }

  if (payload.unsubscribeUrl) {
    body.mime_headers = {
      'List-Unsubscribe': `<${payload.unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    };
  }

  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: normalizeZeptoToken(token),
      },
      body: JSON.stringify(body),
    });

    const rawText = await res.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // Non-JSON error body
    }

    if (!res.ok) {
      return {
        ok: false,
        provider: 'zeptomail',
        error: `ZeptoMail HTTP ${res.status}: ${rawText.slice(0, 320)}`,
      };
    }

    const requestId =
      typeof parsed.request_id === 'string'
        ? parsed.request_id
        : typeof parsed.message === 'string'
          ? parsed.message
          : crypto.randomUUID();

    return {
      ok: true,
      provider: 'zeptomail',
      messageId: requestId,
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'zeptomail',
      error: err instanceof Error ? err.message : 'Network error calling ZeptoMail API',
    };
  }
}

function wrapEmailShell({
  preheader,
  contentHtml,
  siteUrl,
  unsubscribeUrl,
}: {
  preheader: string;
  contentHtml: string;
  siteUrl: string;
  unsubscribeUrl?: string;
}): string {
  const unsubBlock = unsubscribeUrl
    ? `<p style="margin:8px 0 0 0;font-size:12px;color:#575751;">
         No longer want these dispatches?
         <a href="${escapeHtml(unsubscribeUrl)}" style="color:#c83219;text-decoration:underline;">One-click unsubscribe</a>
       </p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>The Yield Stack</title>
</head>
<body style="margin:0;padding:0;background-color:#faf9f5;color:#0e0e0e;font-family:Georgia,'Times New Roman',serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#faf9f5;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background-color:#ffffff;border:1px solid #d8d6ce;border-top:4px solid #0e0e0e;">
          <tr>
            <td style="padding:22px 32px 18px 32px;background-color:#faf9f5;border-bottom:2px solid #0e0e0e;">
              <div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;font-size:18px;letter-spacing:-0.02em;text-transform:uppercase;color:#0e0e0e;font-weight:800;">
                THE YIELD STACK<span style="color:#c83219;">.</span>
              </div>
              <div style="font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#575751;margin-top:4px;">
                Positioning Strategically for Macro Trends Affecting Fintech Products
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 32px;font-size:16px;line-height:1.7;color:#2e2e2a;">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px 24px 32px;background-color:#faf9f5;border-top:2px solid #0e0e0e;text-align:left;font-family:'Courier New',Courier,monospace;">
              <p style="margin:0;font-size:11px;color:#575751;text-transform:uppercase;letter-spacing:0.04em;">
                Published by <strong style="color:#0e0e0e;">Joshua Olatunji</strong> ·
                <a href="${escapeHtml(siteUrl)}" style="color:#0e0e0e;text-decoration:underline;">Web Ledger</a> ·
                <a href="${escapeHtml(siteUrl)}/rss.xml" style="color:#0e0e0e;text-decoration:underline;">RSS</a>
              </p>
              ${unsubBlock}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildConfirmEmail({
  siteUrl,
  confirmUrl,
  preferredMode,
}: {
  siteUrl: string;
  confirmUrl: string;
  preferredMode: 'technical' | 'plain';
}): { subject: string; html: string; text: string } {
  const modeLabel = preferredMode === 'plain' ? 'Plain-English Editions' : 'Institutional / Technical Editions';
  const subject = 'Confirm your subscription to The Yield Stack';
  const contentHtml = `
    <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#0f172a;">
      Confirm your subscription
    </h1>
    <p style="margin:0 0 16px 0;">
      Thanks for subscribing to <strong>The Yield Stack</strong>. Please confirm your email address so we can deliver new macro-fintech briefings directly to your inbox (set to <strong>${escapeHtml(modeLabel)}</strong>).
    </p>
    <p style="margin:24px 0;">
      <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:12px 24px;background-color:#0e0e0e;color:#faf9f5;font-family:'Courier New',Courier,monospace;font-weight:700;font-size:13px;text-transform:uppercase;text-decoration:none;letter-spacing:0.06em;">
        Confirm Subscription
      </a>
    </p>
    <p style="margin:0;font-size:13px;color:#64748b;">
      If the button does not open, paste this link in your browser:<br />
      <a href="${escapeHtml(confirmUrl)}" style="color:#0f172a;word-break:break-all;">${escapeHtml(confirmUrl)}</a>
    </p>
    <p style="margin:18px 0 0 0;font-size:13px;color:#64748b;">
      If you did not request this, you can safely ignore this message.
    </p>
  `;

  const text = [
    'Confirm your subscription to The Yield Stack',
    '',
    `Preference: ${modeLabel}`,
    `Confirm here: ${confirmUrl}`,
    '',
    'If you did not request this, simply ignore this email.',
  ].join('\n');

  return {
    subject,
    html: wrapEmailShell({
      preheader: 'One click to confirm your Yield Stack briefings.',
      contentHtml,
      siteUrl,
    }),
    text,
  };
}

export function buildWelcomeEmail({
  siteUrl,
  latestEdition,
  unsubscribeUrl,
}: {
  siteUrl: string;
  latestEdition?: Edition;
  unsubscribeUrl: string;
}): { subject: string; html: string; text: string } {
  const subject = 'Welcome to The Yield Stack';
  const latestBlock = latestEdition
    ? `<div style="margin:22px 0;padding:18px 20px;background-color:#faf9f5;border-left:3px solid #c83219;">
         <div style="font-family:'Courier New',Courier,monospace;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#c83219;">
           LATEST MONOGRAPH · ${escapeHtml(latestEdition.editionId)}
         </div>
         <div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;font-size:19px;font-weight:800;color:#0e0e0e;margin:6px 0 8px 0;">
           ${escapeHtml(latestEdition.title)}
         </div>
         <p style="margin:0 0 12px 0;font-size:14px;color:#2e2e2a;">${escapeHtml(latestEdition.keyThesis)}</p>
         <a href="${escapeHtml(`${siteUrl}/editions/${latestEdition.slug}`)}" style="font-family:'Courier New',Courier,monospace;font-size:12px;font-weight:700;text-transform:uppercase;color:#c83219;text-decoration:underline;">
           Read full edition on the web &rarr;
         </a>
       </div>`
    : '';

  const contentHtml = `
    <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#0f172a;">
      You are on the list.
    </h1>
    <p style="margin:0 0 14px 0;">
      Welcome to <strong>The Yield Stack</strong>. Each edition breaks down central bank liquidity mechanics, sovereign settlement rails, project finance structures, and programmable treasury infrastructure.
    </p>
    ${latestBlock}
    <p style="margin:18px 0 0 0;font-size:14px;color:#475569;">
      You can also subscribe via <a href="${escapeHtml(`${siteUrl}/rss.xml`)}" style="color:#0f172a;text-decoration:underline;">RSS</a> or browse the complete archive at <a href="${escapeHtml(siteUrl)}" style="color:#0f172a;text-decoration:underline;">${escapeHtml(siteUrl)}</a>.
    </p>
  `;

  const text = [
    'Welcome to The Yield Stack!',
    '',
    'Your subscription is confirmed.',
    latestEdition ? `Latest edition (${latestEdition.editionId}): ${latestEdition.title}` : '',
    latestEdition ? `Read online: ${siteUrl}/editions/${latestEdition.slug}` : '',
    `Archive: ${siteUrl}`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    subject,
    html: wrapEmailShell({
      preheader: 'Your subscription to The Yield Stack is confirmed.',
      contentHtml,
      siteUrl,
      unsubscribeUrl,
    }),
    text,
  };
}

export function buildEditionEmail({
  siteUrl,
  edition,
  mode,
  unsubscribeUrl,
}: {
  siteUrl: string;
  edition: Edition;
  mode: 'technical' | 'plain';
  unsubscribeUrl: string;
}): { subject: string; html: string; text: string } {
  const usePlain = mode === 'plain' && Boolean(edition.plain);
  const body = usePlain ? edition.plain! : edition.technical!;
  const editionUrl = `${siteUrl}/editions/${edition.slug}${usePlain ? '?mode=plain' : ''}`;
  const altUrl = edition.hasPlainEdition
    ? `${siteUrl}/editions/${edition.slug}${usePlain ? '' : '?mode=plain'}`
    : null;

  const subject = `${edition.editionId}: ${usePlain && body.extractedTitle ? body.extractedTitle : edition.title}`;
  const coverBlock = edition.coverImage
    ? `<p style="margin:0 0 22px 0;">
         <a href="${escapeHtml(editionUrl)}" style="display:block;border:1px solid #0e0e0e;">
           <img src="${escapeHtml(`${siteUrl}${edition.coverImage}`)}" alt="${escapeHtml(edition.title)}" style="width:100%;height:auto;display:block;" />
         </a>
       </p>`
    : '';

  const altModeBanner = altUrl
    ? `<p style="margin:0 0 22px 0;padding:10px 14px;background-color:#faf9f5;border:1px solid #d8d6ce;font-family:'Courier New',Courier,monospace;font-size:12px;color:#2e2e2a;">
         REGISTER: <strong>${usePlain ? 'PLAIN-ENGLISH' : 'INSTITUTIONAL / TECHNICAL'}</strong> ·
         <a href="${escapeHtml(altUrl)}" style="color:#c83219;font-weight:700;text-decoration:underline;margin-left:4px;">
           Switch to ${usePlain ? 'Technical Edition' : 'Plain-English Edition'} &rarr;
         </a>
       </p>`
    : '';

  const renderedBody = body.emailHtml.replaceAll('{{SITE_URL}}', siteUrl);

  const contentHtml = `
    <div style="font-family:'Courier New',Courier,monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#c83219;margin-bottom:8px;">
      ${escapeHtml(edition.editionId)} · ${escapeHtml(edition.pillar)} · ${escapeHtml(formatDate(edition.publishDate))}
    </div>
    <h1 style="margin:0 0 14px 0;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;font-size:28px;font-weight:800;line-height:1.15;letter-spacing:-0.02em;color:#0e0e0e;">
      ${escapeHtml(usePlain && body.extractedTitle ? body.extractedTitle : edition.title)}
    </h1>
    <p style="margin:0 0 20px 0;font-family:'Courier New',Courier,monospace;font-size:12px;color:#575751;">
      <a href="${escapeHtml(editionUrl)}" style="color:#0e0e0e;text-decoration:underline;">Read in browser with interactive diagrams</a>
      · ${body.readingTimeMinutes} min read
    </p>
    ${coverBlock}
    ${altModeBanner}
    <div style="font-size:16px;line-height:1.7;color:#2e2e2a;">
      ${renderedBody}
    </div>
    <div style="margin-top:28px;padding-top:18px;border-top:2px solid #0e0e0e;">
      <a href="${escapeHtml(editionUrl)}" style="display:inline-block;padding:11px 20px;background-color:#0e0e0e;color:#faf9f5;font-family:'Courier New',Courier,monospace;font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;text-decoration:none;">
        View Diagrams &amp; Web Ledger &rarr;
      </a>
    </div>
  `;

  const text = [
    `${edition.editionId}: ${edition.title}`,
    `${edition.pillar} | ${formatDate(edition.publishDate)}`,
    '',
    edition.keyThesis,
    '',
    `Read the full edition with diagrams: ${editionUrl}`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join('\n');

  return {
    subject,
    html: wrapEmailShell({
      preheader: edition.hook || edition.keyThesis,
      contentHtml,
      siteUrl,
      unsubscribeUrl,
    }),
    text,
  };
}
