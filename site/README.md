# The Yield Stack (Newsletter Site & Deployment Pipeline)

Built with **Astro** (`@astrojs/cloudflare`), **Cloudflare Workers + Static Assets**, **Cloudflare D1**, **RSS**, and **ZeptoMail REST API**.

Git (`../articles/` and `../yield_stack_editorial_crm.csv`) is the single source of truth. Every `npm run build` automatically compiles articles, strips `## LinkedIn Distribution Pack`, copies covers and 2x `.drawio` PNG diagrams, audits for zero em dashes, and generates `/rss.xml`, `/sitemap.xml`, and email-ready HTML.

---

## 1. Local Development

```bash
cd site
cp .dev.vars.example .dev.vars
npm install
npm run db:migrate:local
npm run dev
```

Open **http://localhost:4321**. In local dev, `EMAIL_PROVIDER=console` prints confirmation, welcome, and broadcast emails directly in your terminal.

---

## 2. GitHub Actions -> Cloudflare Deployment Pipeline

Deployment is automated via [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) on every push to `main` (touching `articles/`, `yield_stack_editorial_crm.csv`, or `site/`) or manually via **Actions -> Run workflow**.

### Required GitHub Repository Secrets
Add these under **GitHub Repo -> Settings -> Secrets and variables -> Actions -> Secrets**:

| Secret | Value |
| :--- | :--- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with **Workers Scripts: Edit**, **D1: Edit**, and **Account Settings: Read** (plus **DNS/Zone: Edit** if using a custom domain) |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare Account ID |
| `ZEPTOMAIL_TOKEN` | Your ZeptoMail Send Mail Token (`Zoho-enczapikey ...`) |
| `ADMIN_API_KEY` | Random secret bearer token used by `npm run broadcast` |

### Optional GitHub Repository Variables
Add these under **GitHub Repo -> Settings -> Secrets and variables -> Actions -> Variables**:

| Variable | Example | Notes |
| :--- | :--- | :--- |
| `CUSTOM_DOMAIN` | `yieldstack.etentlabs.com` | Automatically binds the Cloudflare Custom Domain on deploy |
| `SITE_URL` | `https://yieldstack.etentlabs.com` | Defaults to `https://<CUSTOM_DOMAIN>` when `CUSTOM_DOMAIN` is set |
| `ZEPTOMAIL_API_URL` | `https://api.zeptomail.com/v1.1/email` | Use `.eu` or `.in` if your ZeptoMail account is in EU/IN |
| `ZEPTOMAIL_FROM_EMAIL` | `newsletter@yourdomain.com` | Verified ZeptoMail sender address |
| `ZEPTOMAIL_FROM_NAME` | `Joshua Olatunji \| The Yield Stack` | Display name in subscriber inboxes |
| `CLOUDFLARE_D1_DATABASE_ID` | `<d1-uuid>` | Optional: leave blank to let `cf deploy --provision` auto-provision `yield-stack-db` |

> Note: D1 tables (`subscribers`, `broadcasts`, `delivery_log`) auto-initialize safely via `CREATE TABLE IF NOT EXISTS` on first request, and the formal migration also lives in `site/migrations/0001_init.sql`.

---

## 3. Publishing & Sending a New Edition

1. Add the Markdown article in `../articles/`, render `.drawio` diagrams (`python3 scripts/render_drawio.py ...`), and register the row (including `hero_metrics`) in `../yield_stack_editorial_crm.csv`.
2. Commit and push to `main` — GitHub Actions builds and deploys automatically to Cloudflare.
3. Dispatch email briefings to confirmed subscribers:
   ```bash
   cd site
   SITE_URL=https://yieldstack.etentlabs.com ADMIN_API_KEY=... npm run broadcast -- --edition YS-18 --dry-run
   SITE_URL=https://yieldstack.etentlabs.com ADMIN_API_KEY=... npm run broadcast -- --edition YS-18 --test you@yourdomain.com
   SITE_URL=https://yieldstack.etentlabs.com ADMIN_API_KEY=... npm run broadcast -- --edition YS-18 --live
   ```

## 4. Exporting Your Subscriber List

```bash
curl -H "Authorization: Bearer $ADMIN_API_KEY" \
  "https://yieldstack.etentlabs.com/api/admin/subscribers?format=csv" \
  -o subscribers.csv
```
