import { defineConfig } from 'vite';
export default defineConfig({
  base: '/ferramentas/converter/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', assetsInlineLimit: 0 },
});
