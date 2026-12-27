#!/usr/bin/env node
/**
 * CLI dispatcher for sending a Yield Stack edition through the deployed Cloudflare Worker.
 *
 * Examples:
 *   npm run broadcast -- --edition YS-17 --dry-run
 *   npm run broadcast -- --edition YS-17 --test you@domain.com
 *   npm run broadcast -- --edition YS-17 --live
 *   npm run broadcast -- --edition YS-17 --live --mode plain
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.resolve(__dirname, '..');

function loadDevVars() {
  const devVarsPath = path.join(SITE_DIR, '.dev.vars');
  if (!fs.existsSync(devVarsPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(devVarsPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return out;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (!cur.startsWith('--')) continue;
    const key = cur.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

async function main() {
  const devVars = loadDevVars();
  const args = parseArgs(process.argv.slice(2));

  const editionId = args.edition;
  if (!editionId) {
    console.error(
      'Usage: npm run broadcast -- --edition YS-17 [--dry-run | --test email@domain.com | --live] [--mode technical|plain|preference] [--url https://...]',
    );
    process.exit(1);
  }

  const baseUrl = (args.url || process.env.SITE_URL || devVars.SITE_URL || 'http://localhost:4321').replace(
    /\/$/,
    '',
  );
  const apiKey = process.env.ADMIN_API_KEY || devVars.ADMIN_API_KEY;
  if (!apiKey) {
    console.error('Missing ADMIN_API_KEY in environment or site/.dev.vars');
    process.exit(1);
  }

  const isLive = Boolean(args.live);
  const dryRun = args['dry-run'] ? true : !isLive && !args.test;

  const payload = {
    editionId: String(editionId).toUpperCase(),
    mode: args.mode || 'preference',
    dryRun,
    ...(args.test ? { testEmail: String(args.test) } : {}),
    ...(args.limit ? { limit: Number(args.limit) } : {}),
  };

  console.log(`[broadcast] POST ${baseUrl}/api/admin/send`, payload);

  const res = await fetch(`${baseUrl}/api/admin/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
  if (!res.ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
