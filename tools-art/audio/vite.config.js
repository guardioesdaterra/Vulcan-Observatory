import { defineConfig } from 'vite';
export default defineConfig({
  base: '/ferramentas/audio/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020' },
});
