import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'path';
import { builtinModules } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import dts from 'vite-plugin-dts';

// Plugin to add shebang to bin output after build
function addShebang(): Plugin {
  return {
    name: 'add-shebang',
    writeBundle(options, bundle) {
      const binFile = resolve(options.dir || 'dist', 'bin.js');
      try {
        const content = readFileSync(binFile, 'utf-8');
        if (!content.startsWith('#!')) {
          writeFileSync(binFile, `#!/usr/bin/env node\n${content}`);
        }
      } catch {
        // File might not exist yet
      }
    }
  };
}

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        bin: resolve(__dirname, 'src/bin.ts')
      },
      formats: ['es']
    },
    rollupOptions: {
      external: [
        // All Node.js built-ins
        ...builtinModules,
        ...builtinModules.map(m => `node:${m}`),
        // Dependencies that should not be bundled
        'vite',
        'cac',
        'picocolors',
        'zod',
        'marked',
        '@playwright/test',
        /^@clearforest\//
      ]
    },
    sourcemap: true,
    target: 'node23',
    ssr: true
  },
  plugins: [
    dts({
      rollupTypes: false,
      entryRoot: 'src'
    }),
    addShebang()
  ],
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
  }
});
