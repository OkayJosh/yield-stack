# The Yield Stack — Workspace Editorial & Publishing Rules

## Formatting & Editorial Invariants
- **Zero Em Dashes (`—`):** Never use em dashes in newsletter headlines, article bodies, figure captions, or LinkedIn newsjacking posts. Use colons, commas, parentheses, or periods instead. Always verify with `grep -n "—" <file>` before finalizing or uploading.
- **Dual-Audience Clarity:** Keep LinkedIn newsjacking posts short, plain-English, and mobile-scannable (with links in the first comment). When drafting editions from dense macro briefs, keep prose crisp and offer a plain-English/layman edition when requested.
- **Exclude Distribution Pack from Article Body:** Never paste the `## LinkedIn Distribution Pack` section into the LinkedIn Newsletter article body; keep it strictly for feed announcement posts.
- **Zero Tech-Stack Leakage in Public Copy:** Never mention hosting providers, databases, email APIs, frameworks, or internal workspace workflows (e.g., Cloudflare, Workers, D1, ZeptoMail, Astro, self-hosted, workspace CRM) in reader-facing UI, headers, footers, subscribe prompts, or subscriber emails. Keep public copy strictly editorial.

## Visual & Asset Hygiene
- **Inspect Rendered Diagrams Visually:** After rendering `.drawio` diagrams to PNG, visually inspect every PNG before uploading to verify zero overlapping arrows, clipped labels, or broken text.
- **Cover Art Semantics:** Cover art (16:9 dark navy/emerald/gold editorial style) must include concrete financial/domain visual cues (e.g., FX currency symbols inside flow pipes rather than generic empty tubes) and avoid cluttered text overlays.

## Publishing Safety & CRM Sync
- **Save as Draft Only:** When using `/browser` to upload a LinkedIn Newsletter edition, always save as `Draft - saved` and never click final **Publish** without explicit user confirmation.
- **Update Editorial CRM:** Register every new edition (`YS-XX`) and update its status, draft URL, diagram status, and cover image status in `yield_stack_editorial_crm.csv`.
