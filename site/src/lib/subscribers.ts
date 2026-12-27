import type { D1Database } from '@cloudflare/workers-types';

export interface SubscriberRow {
  id: number;
  email: string;
  name: string;
  status: 'pending' | 'active' | 'unsubscribed';
  preferred_mode: 'technical' | 'plain';
  confirm_token: string;
  unsubscribe_token: string;
  source: string;
  created_at: string;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
}

export function generateToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

let schemaEnsured = false;

export async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaEnsured) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'unsubscribed')),
      preferred_mode TEXT NOT NULL DEFAULT 'technical' CHECK (preferred_mode IN ('technical', 'plain')),
      confirm_token TEXT NOT NULL UNIQUE,
      unsubscribe_token TEXT NOT NULL UNIQUE,
      source TEXT DEFAULT 'website',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      confirmed_at TEXT,
      unsubscribed_at TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS broadcasts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      edition_id TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'technical' CHECK (mode IN ('technical', 'plain')),
      subject TEXT NOT NULL,
      sent_count INTEGER NOT NULL DEFAULT 0,
      failed_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS delivery_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      edition_id TEXT NOT NULL,
      subscriber_id INTEGER NOT NULL,
      email TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('sent', 'failed')),
      provider_message_id TEXT,
      error TEXT,
      sent_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      UNIQUE(edition_id, subscriber_id),
      FOREIGN KEY (subscriber_id) REFERENCES subscribers(id) ON DELETE CASCADE
    )`),
  ]);
  schemaEnsured = true;
}

export async function upsertPendingSubscriber(
  db: D1Database,
  {
    email,
    name = '',
    preferredMode = 'technical',
    source = 'website',
  }: {
    email: string;
    name?: string;
    preferredMode?: 'technical' | 'plain';
    source?: string;
  },
): Promise<{ subscriber: SubscriberRow; alreadyActive: boolean }> {
  await ensureSchema(db);
  const normalized = email.trim().toLowerCase();
  const existing = await db
    .prepare('SELECT * FROM subscribers WHERE email = ?')
    .bind(normalized)
    .first<SubscriberRow>();

  if (existing) {
    if (existing.status === 'active') {
      // Allow updating preferred mode without downgrading status
      if (existing.preferred_mode !== preferredMode) {
        await db
          .prepare('UPDATE subscribers SET preferred_mode = ? WHERE id = ?')
          .bind(preferredMode, existing.id)
          .run();
      }
      return {
        subscriber: { ...existing, preferred_mode: preferredMode },
        alreadyActive: true,
      };
    }

    // Re-issue confirm token for pending or previously unsubscribed reader
    const newConfirmToken = generateToken();
    await db
      .prepare(
        `UPDATE subscribers
         SET status = 'pending',
             name = COALESCE(NULLIF(?, ''), name),
             preferred_mode = ?,
             confirm_token = ?,
             unsubscribed_at = NULL
         WHERE id = ?`,
      )
      .bind(name.trim(), preferredMode, newConfirmToken, existing.id)
      .run();

    const updated = await db
      .prepare('SELECT * FROM subscribers WHERE id = ?')
      .bind(existing.id)
      .first<SubscriberRow>();
    return { subscriber: updated!, alreadyActive: false };
  }

  const confirmToken = generateToken();
  const unsubscribeToken = generateToken();
  await db
    .prepare(
      `INSERT INTO subscribers (email, name, status, preferred_mode, confirm_token, unsubscribe_token, source)
       VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
    )
    .bind(normalized, name.trim(), preferredMode, confirmToken, unsubscribeToken, source)
    .run();

  const created = await db
    .prepare('SELECT * FROM subscribers WHERE email = ?')
    .bind(normalized)
    .first<SubscriberRow>();
  return { subscriber: created!, alreadyActive: false };
}

export async function confirmSubscriberByToken(
  db: D1Database,
  token: string,
): Promise<{ subscriber: SubscriberRow | null; newlyConfirmed: boolean }> {
  await ensureSchema(db);
  const existing = await db
    .prepare('SELECT * FROM subscribers WHERE confirm_token = ?')
    .bind(token.trim())
    .first<SubscriberRow>();

  if (!existing) {
    return { subscriber: null, newlyConfirmed: false };
  }

  if (existing.status === 'active') {
    return { subscriber: existing, newlyConfirmed: false };
  }

  await db
    .prepare(
      `UPDATE subscribers
       SET status = 'active',
           confirmed_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'),
           unsubscribed_at = NULL
       WHERE id = ?`,
    )
    .bind(existing.id)
    .run();

  const confirmed = await db
    .prepare('SELECT * FROM subscribers WHERE id = ?')
    .bind(existing.id)
    .first<SubscriberRow>();
  return { subscriber: confirmed!, newlyConfirmed: true };
}

export async function unsubscribeByToken(
  db: D1Database,
  token: string,
): Promise<SubscriberRow | null> {
  await ensureSchema(db);
  const existing = await db
    .prepare('SELECT * FROM subscribers WHERE unsubscribe_token = ?')
    .bind(token.trim())
    .first<SubscriberRow>();

  if (!existing) return null;

  await db
    .prepare(
      `UPDATE subscribers
       SET status = 'unsubscribed',
           unsubscribed_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
       WHERE id = ?`,
    )
    .bind(existing.id)
    .run();

  return await db
    .prepare('SELECT * FROM subscribers WHERE id = ?')
    .bind(existing.id)
    .first<SubscriberRow>();
}

export async function getActiveSubscribers(db: D1Database): Promise<SubscriberRow[]> {
  await ensureSchema(db);
  const { results } = await db
    .prepare(`SELECT * FROM subscribers WHERE status = 'active' ORDER BY id ASC`)
    .all<SubscriberRow>();
  return results || [];
}

export async function getSubscriberCounts(
  db: D1Database,
): Promise<{ active: number; pending: number; unsubscribed: number; total: number }> {
  await ensureSchema(db);
  const { results } = await db
    .prepare(`SELECT status, COUNT(*) as count FROM subscribers GROUP BY status`)
    .all<{ status: string; count: number }>();

  const counts = { active: 0, pending: 0, unsubscribed: 0, total: 0 };
  for (const row of results || []) {
    if (row.status === 'active') counts.active = Number(row.count);
    if (row.status === 'pending') counts.pending = Number(row.count);
    if (row.status === 'unsubscribed') counts.unsubscribed = Number(row.count);
    counts.total += Number(row.count);
  }
  return counts;
}

export async function getDeliveredSubscriberIds(
  db: D1Database,
  editionId: string,
): Promise<Set<number>> {
  const { results } = await db
    .prepare(`SELECT subscriber_id FROM delivery_log WHERE edition_id = ? AND status = 'sent'`)
    .bind(editionId)
    .all<{ subscriber_id: number }>();
  return new Set((results || []).map((r) => Number(r.subscriber_id)));
}

export async function recordDelivery(
  db: D1Database,
  {
    editionId,
    subscriberId,
    email,
    status,
    providerMessageId,
    error,
  }: {
    editionId: string;
    subscriberId: number;
    email: string;
    status: 'sent' | 'failed';
    providerMessageId?: string;
    error?: string;
  },
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO delivery_log (edition_id, subscriber_id, email, status, provider_message_id, error)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(edition_id, subscriber_id) DO UPDATE SET
         status = excluded.status,
         provider_message_id = excluded.provider_message_id,
         error = excluded.error,
         sent_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`,
    )
    .bind(editionId, subscriberId, email, status, providerMessageId || null, error || null)
    .run();
}

export async function recordBroadcast(
  db: D1Database,
  {
    editionId,
    mode,
    subject,
    sentCount,
    failedCount,
  }: {
    editionId: string;
    mode: 'technical' | 'plain';
    subject: string;
    sentCount: number;
    failedCount: number;
  },
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO broadcasts (edition_id, mode, subject, sent_count, failed_count)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(editionId, mode, subject, sentCount, failedCount)
    .run();
}
