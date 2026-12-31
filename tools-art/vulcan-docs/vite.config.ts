import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "path";

const docmostEditorExt = path.resolve(
  __dirname,
  "../docmost/packages/editor-ext/src",
);

export default defineConfig(({ mode }) => ({
  // em produção o suite é servido de pastas diferentes (/ferramentas/planilhas/app/,
  // /ferramentas/apresentacoes/app/, /ferramentas/docs-novo/app/), então os
  // caminhos dos assets são relativos: um build serve os três.
  base: mode === "production" ? "./" : "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@docmost/editor-ext": docmostEditorExt,
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    fs: { allow: [path.resolve(__dirname, ".."), path.resolve(__dirname)] },
  },
  build: { chunkSizeWarningLimit: 2000 },
}));
