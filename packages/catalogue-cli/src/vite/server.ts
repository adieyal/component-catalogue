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
        resolveId(id) {
          if (id === VIRTUAL_ENTRY_ID || id === '/@catalogue/entry.ts') {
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
        transformIndexHtml() {
          return createHtmlTemplate(config);
        },
      },
    ],
    server: {
      port: config.port,
    },
    build: {
      outDir: config.outPath,
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: 'index.html',
        },
      },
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

  // Generate index.html for build
  const { writeFileSync, mkdirSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');

  // Ensure output directory exists
  if (!existsSync(config.configDir)) {
    mkdirSync(config.configDir, { recursive: true });
  }

  // Write temporary index.html
  const indexPath = join(config.configDir, 'index.html');
  writeFileSync(indexPath, createHtmlTemplate(config));

  try {
    await viteBuild(viteConfig);
  } finally {
    // Clean up temporary index.html
    const { unlinkSync } = await import('node:fs');
    try {
      unlinkSync(indexPath);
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
