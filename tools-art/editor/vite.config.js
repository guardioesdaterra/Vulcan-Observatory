import { defineConfig } from 'vite';
export default defineConfig({
  base: '/ferramentas/editor/app/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020' },
});
