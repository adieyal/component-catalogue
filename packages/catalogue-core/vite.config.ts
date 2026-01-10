import { defineConfig } from 'vite';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'CatalogueCore',
      formats: ['es'],
      fileName: 'index'
    },
    rollupOptions: {
      external: ['marked', 'zod']
    },
    sourcemap: true
  },
  plugins: [
    dts({
      rollupTypes: true,
      entryRoot: 'src'
    })
  ],
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
  }
});
