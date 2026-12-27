import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---/;
const IMPORT_STMT_RE = /^\s*import\b[\s\S]*?(?:from\s+['"][^'"]*['"]|['"][^'"]*['"]);?\s*$/gm;
const EXPORT_DECL_RE = /^(\s*)export\s+(?=(?:const|let|var|async\s+function|function|class|type|interface|enum)\b)/gm;

/**
 * Workaround for @astrojs/cloudflare@15.0.0 rolldown dep-scan bug:
 * Its built-in `astro-frontmatter-scan` wraps `.astro` frontmatter in
 * `async function __astro__() { ... }` without stripping `export` on
 * `export const prerender` / `export function getStaticPaths`, causing
 * Rolldown parse errors during `astro dev` dependency scanning.
 */
function fixedAstroFrontmatterScanPlugin() {
  return {
    name: 'astro-frontmatter-scan-fixed',
    async load(id) {
      if (!id.endsWith('.astro')) return;
      let code;
      try {
        code = await readFile(id, 'utf-8');
      } catch {
        return { code: 'export default {}', moduleType: 'ts' };
      }
      const match = FRONTMATTER_RE.exec(code);
      if (!match) {
        return { code: 'export default {}', moduleType: 'ts' };
      }
      const imports = [];
      const body = match[1]
        .replace(IMPORT_STMT_RE, (stmt) => {
          imports.push(stmt.trim());
          return '';
        })
        .replace(EXPORT_DECL_RE, '$1');
      return {
        code: `${imports.join('\n')}\nasync function __astro__() {\n${body}\n}\nexport default {}`,
        moduleType: 'ts',
      };
    },
  };
}

function patchCloudflareDepScan() {
  return {
    name: 'patch-cloudflare-astro-dep-scan',
    enforce: 'post',
    configResolved(resolved) {
      for (const envCfg of Object.values(resolved.environments || {})) {
        const plugins = envCfg?.optimizeDeps?.rolldownOptions?.plugins;
        if (!Array.isArray(plugins)) continue;
        for (let i = 0; i < plugins.length; i++) {
          if (plugins[i] && plugins[i].name === 'astro-frontmatter-scan') {
            plugins[i] = fixedAstroFrontmatterScanPlugin();
          }
        }
      }
    },
  };
}

export default defineConfig({
  site: process.env.SITE_URL || 'https://yieldstack.etentlabs.com',
  output: 'server',
  session: false,
  adapter: cloudflare({
    imageService: 'compile',
  }),
  vite: {
    plugins: [patchCloudflareDepScan()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
