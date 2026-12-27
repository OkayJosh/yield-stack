import { bindings, defineConfig } from '@cloudflare/config';

const customDomain = process.env.CUSTOM_DOMAIN?.trim();
const siteUrl =
  process.env.SITE_URL?.trim() ||
  (customDomain ? `https://${customDomain}` : 'https://yield-stack.workers.dev');

const d1Id =
  process.env.CLOUDFLARE_D1_DATABASE_ID?.trim() ||
  (process.env.CI ? undefined : 'yield-stack-local-db');

export default defineConfig({
  worker: {
    name: 'yield-stack',
    compatibilityDate: '2026-04-11',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: '@astrojs/cloudflare/entrypoints/server',
    ...(customDomain ? { domains: [customDomain] } : {}),
    env: {
      DB: bindings.d1({
        name: 'yield-stack-db',
        ...(d1Id ? { id: d1Id } : {}),
      }),
      SITE_URL: bindings.text(siteUrl),
      SITE_NAME: bindings.text('The Yield Stack'),
      EMAIL_PROVIDER: bindings.text(process.env.EMAIL_PROVIDER || 'zeptomail'),
      ZEPTOMAIL_API_URL: bindings.text(
        process.env.ZEPTOMAIL_API_URL || 'https://api.zeptomail.com/v1.1/email',
      ),
      ZEPTOMAIL_FROM_EMAIL: bindings.text(
        process.env.ZEPTOMAIL_FROM_EMAIL || 'newsletter@yourdomain.com',
      ),
      ZEPTOMAIL_FROM_NAME: bindings.text(
        process.env.ZEPTOMAIL_FROM_NAME || 'Joshua Olatunji | The Yield Stack',
      ),
      ZEPTOMAIL_TOKEN: bindings.secret(),
      ADMIN_API_KEY: bindings.secret(),
    },
  },
});
