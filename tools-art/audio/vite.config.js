import { defineConfig } from 'vite';
export default defineConfig({
  base: '/ferramentas/audio/app/',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020' },
});
