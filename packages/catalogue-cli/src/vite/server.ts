/**
 * Vite server configuration for the catalogue.
 */

import { createServer, build as viteBuild, preview as vitePreview, type InlineConfig } from 'vite';
import { resolve } from 'node:path';
import { cataloguePlugin, createHtmlTemplate } from './plugin.js';
import { entryTemplate } from './entry.js';
import type { ResolvedConfig } from '../config/index.js';

const VIRTUAL_ENTRY_ID = '@catalogue/entry.ts';
const RESOLVED_VIRTUAL_ENTRY_ID = '\0' + VIRTUAL_ENTRY_ID;
const VIRTUAL_ENTRY_PATH = '/@catalogue/entry.ts';

/**
 * Create base Vite config for the catalogue.
 */
function createViteConfig(config: ResolvedConfig, mode: 'development' | 'production'): InlineConfig {
  const componentsEntry = config.components?.entry
    ? resolve(config.configDir, config.components.entry)
    : resolve(config.configDir, './src/components/index.ts');

  return {
    root: config.configDir,
    base: config.basePath,
    mode,
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
    },
    plugins: [
      cataloguePlugin({ config }),
      {
        name: 'catalogue-entry',
        enforce: 'pre',
        resolveId(id) {
          if (id === VIRTUAL_ENTRY_ID || id === VIRTUAL_ENTRY_PATH || id.endsWith('@catalogue/entry.ts')) {
            return RESOLVED_VIRTUAL_ENTRY_ID;
          }
        },
        load(id) {
          if (id === RESOLVED_VIRTUAL_ENTRY_ID) {
            return entryTemplate.replace('{{COMPONENTS_ENTRY}}', componentsEntry);
          }
        },
      },
      {
        name: 'catalogue-html',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url === '/' || req.url?.startsWith('/?')) {
              res.setHeader('Content-Type', 'text/html');
              server.transformIndexHtml('/', createHtmlTemplate(config)).then(html => {
                res.end(html);
              });
              return;
            }
            next();
          });
        },
        // Only transform HTML in dev mode - production uses the written index.html
        transformIndexHtml: {
          order: 'pre',
          handler(html, ctx) {
            // In dev mode, return our template
            if (ctx.server) {
              return createHtmlTemplate(config);
            }
            // In build mode, don't transform - let Vite process the file as-is
            return html;
          },
        },
      },
    ],
    server: {
      port: config.port,
    },
    build: {
      outDir: config.outPath,
      emptyOutDir: true,
    },
    ...(config.vite || {}),
  };
}

/**
 * Start the development server.
 */
export async function startDevServer(config: ResolvedConfig): Promise<void> {
  const viteConfig = createViteConfig(config, 'development');

  const server = await createServer(viteConfig);
  await server.listen();

  server.printUrls();
}

/**
 * Build the static site.
 */
export async function buildStatic(config: ResolvedConfig): Promise<void> {
  const viteConfig = createViteConfig(config, 'production');

  // Generate index.html and entry.ts for build
  const { writeFileSync, mkdirSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');

  // Ensure output directory exists
  if (!existsSync(config.configDir)) {
    mkdirSync(config.configDir, { recursive: true });
  }

  // Resolve components entry
  const componentsEntry = config.components?.entry
    ? resolve(config.configDir, config.components.entry)
    : resolve(config.configDir, './src/components/index.ts');

  // Write temporary entry.ts that will be bundled
  const entryPath = join(config.configDir, '.catalogue-entry.ts');
  writeFileSync(entryPath, entryTemplate.replace('{{COMPONENTS_ENTRY}}', componentsEntry));

  // Write temporary index.html pointing to the entry
  const indexPath = join(config.configDir, 'index.html');
  writeFileSync(indexPath, createHtmlTemplate(config).replace(
    '/@catalogue/entry.ts',
    './.catalogue-entry.ts'
  ));

  try {
    await viteBuild(viteConfig);
  } finally {
    // Clean up temporary files
    const { unlinkSync } = await import('node:fs');
    try {
      unlinkSync(indexPath);
      unlinkSync(entryPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Start the preview server.
 */
export async function startPreviewServer(config: ResolvedConfig): Promise<void> {
  const viteConfig = createViteConfig(config, 'production');

  const server = await vitePreview({
    ...viteConfig,
    preview: {
      port: config.port,
    },
  });

  server.printUrls();
}
