/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

declare module 'cloudflare:workers' {
  export interface Env {
    DB: D1Database;
    ASSETS: Fetcher;
    SITE_URL?: string;
    SITE_NAME?: string;
    EMAIL_PROVIDER?: string;
    ZEPTOMAIL_TOKEN?: string;
    ZEPTOMAIL_API_URL?: string;
    ZEPTOMAIL_FROM_EMAIL?: string;
    ZEPTOMAIL_FROM_NAME?: string;
    ADMIN_API_KEY?: string;
  }

  export const env: Env;
}
