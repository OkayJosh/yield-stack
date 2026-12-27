---
name: yield-stack-publishing
description: >-
  End-to-end publishing workflow for The Yield Stack newsletter: local .drawio
  to 2x Retina PNG diagram rendering, cover art preparation, CRM registration
  with hero_metrics, GitHub Actions Cloudflare deployment (Astro 7 + cf deploy
  + D1), and ZeptoMail email broadcast. Use when preparing, deploying, or
  broadcasting a Yield Stack edition.
---

# The Yield Stack Publishing Runbook

## 1. Render `.drawio` Diagrams Locally to 2x Retina PNG
Use the workspace headless-Chrome renderer (no diagrams.net cloud export required):

```bash
python3 scripts/render_drawio.py articles/diagrams/<diagram_name>.drawio
```

### Verification
- Inspect every generated `.png` visually via `read_file`.
- Confirm zero overlapping arrows, clean pill labels, and legible text. If arrows cross boxes, adjust box/edge coordinates in the `.drawio` XML and re-run.

## 2. Pre-Publish Verification
1. Verify **0 em dashes (`—`)** across the target article markdown (and any companion layman edition):
   ```bash
   grep -n "—" articles/<edition_file>.md
   ```
2. Confirm the 16:9 cover image (`articles/diagrams/cover_<slug>.jpg`) and all figure PNGs exist in `articles/diagrams/`.
3. Register the edition row in `yield_stack_editorial_crm.csv`:
   - `edition_id` (highest numeric ID becomes the homepage lead monograph)
   - `local_article_path` (`articles/<file>.md`)
   - `source_file` (`articles/<file>-layman-edition.md` if a Plain-English companion exists)
   - `cover_image_status` (`Done (cover_<slug>.jpg)`)
   - `hero_metrics` (`Label=Value|Label=Value*` where trailing `*` highlights the metric in vermilion)

## 3. Build, Preview & Deploy (GitHub Actions -> Cloudflare Workers + D1)
Git (`articles/` + `yield_stack_editorial_crm.csv`) is the single source of truth. The Astro 7 site in `site/` uses `@astrojs/cloudflare` v15 (`site/cloudflare.config.ts`) and deploys via `cf deploy --prebuilt --provision` (not `wrangler deploy`).

1. **Preview locally** (runs `sync-content.mjs`, strips `## LinkedIn Distribution Pack`, audits 0 em dashes, starts local `workerd` + D1 with console email logging):
   ```bash
   cd site && npm run dev
   ```
2. **Validate CI build locally (optional):**
   ```bash
   cd site && npm run deploy:dry-run
   ```
3. **Publish live:** Commit and push to `main`. `.github/workflows/deploy.yml` automatically syncs content, builds static pages + `/rss.xml` + `/sitemap.xml`, provisions/binds Cloudflare D1 (`yield-stack-db`), attaches custom domain `yieldstack.etentlabs.com`, and deploys.

## 4. Email Dispatch via ZeptoMail / Zoho CPaaS
The active Mail Agent (`yield_stack`) uses `https://cpaas.zoho.com/v1.1/email`. Delivery is idempotent via D1 `delivery_log` (re-running never double-emails confirmed subscribers) and respects each reader's Technical vs. Plain-English register.

```bash
cd site
SITE_URL=https://yieldstack.etentlabs.com npm run broadcast -- --edition YS-XX --dry-run
SITE_URL=https://yieldstack.etentlabs.com npm run broadcast -- --edition YS-XX --test you@yourdomain.com
SITE_URL=https://yieldstack.etentlabs.com npm run broadcast -- --edition YS-XX --live
```

*(Note: `ADMIN_API_KEY` is stored in local gitignored `site/.dev.vars` and GitHub Actions Secrets.)*

## 5. Legacy / Optional: LinkedIn Draft Upload
If LinkedIn access is restored and an edition also needs a LinkedIn Newsletter draft, serve `articles/diagrams/` on a temporary localhost CORS server (`127.0.0.1:8765`), inject cover + PNGs into LinkedIn's editor excluding `## LinkedIn Distribution Pack`, save as `Draft - saved` only (never click Publish without explicit user confirmation), and shut down the local server immediately afterward.
