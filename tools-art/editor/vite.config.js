import { defineConfig } from 'vite';
export default defineConfig({
  base: '/ferramentas/editor/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020' },
});
