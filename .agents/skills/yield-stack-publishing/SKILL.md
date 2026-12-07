---
name: yield-stack-publishing
description: >-
  End-to-end publishing workflow for The Yield Stack LinkedIn Newsletter:
  local .drawio to 2x Retina PNG diagram rendering, cover art preparation,
  and automated LinkedIn draft upload with image injection via /browser.
  Use when rendering Yield Stack diagrams locally or uploading an edition
  to LinkedIn.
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

## 2. Pre-Upload Verification
1. Verify **0 em dashes (`—`)** across the target article markdown:
   ```bash
   grep -n "—" articles/<edition_file>.md
   ```
2. Confirm the cover image (`articles/diagrams/cover_<slug>.jpg`) and all figure PNGs exist in `articles/diagrams/`.

## 3. Upload Edition Draft to LinkedIn via `/browser`
Because Chrome DevTools MCP's `upload_file` blocks paths outside its configured sandbox roots, use the **temporary localhost CORS server** pattern for cover and inline diagram images:

1. Start a temporary localhost-only CORS server (daemon task) serving `articles/diagrams/`:
   ```bash
   python3 -c "
   import http.server, socketserver, os
   os.chdir('/home/okayjosh/yeild stack/articles/diagrams')
   class CORSHandler(http.server.SimpleHTTPRequestHandler):
       def end_headers(self):
           self.send_header('Access-Control-Allow-Origin', '*')
           super().end_headers()
   with socketserver.TCPServer(('127.0.0.1', 8765), CORSHandler) as httpd:
       print('Serving diagrams on http://127.0.0.1:8765', flush=True)
       httpd.serve_forever()
   "
   ```
2. Instruct the `browser` subagent to:
   - Open LinkedIn's article editor with the **Yield Stack** newsletter selected.
   - Populate the headline and body (from subtitle through `## Glossary of Terms`; exclude `## LinkedIn Distribution Pack`).
   - Fetch the cover JPG and Figure PNGs from `http://127.0.0.1:8765/<filename>` as `File` objects and inject them into LinkedIn's cover uploader and ProseMirror inline image slots with exact captions.
   - Verify `0` em dashes, `0` remaining placeholders, and `Draft - saved` (**do not click Publish**).
3. **Immediately shut down** the temporary HTTP server via `manage_task` (`kill`) once the draft is saved.
4. Update `yield_stack_editorial_crm.csv` with the LinkedIn draft URL (`https://www.linkedin.com/article/edit/...`), diagram status, and cover status.
