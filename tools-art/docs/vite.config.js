import { defineConfig } from 'vite';
export default defineConfig({
  base: '/ferramentas/docs/app/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', chunkSizeWarningLimit: 8000 },
});
