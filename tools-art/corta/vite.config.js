import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      input: { main: 'index.html', 'studio-entry': 'src/studio-entry.js' },
      output: { entryFileNames: 'assets/[name]-[hash].js', chunkFileNames: 'assets/[name]-[hash].js' },
      // a entrada de biblioteca precisa manter os nomes exportados
      preserveEntrySignatures: 'strict',
    },
  },
  server: { strictPort: true },
  preview: { strictPort: true },
});
