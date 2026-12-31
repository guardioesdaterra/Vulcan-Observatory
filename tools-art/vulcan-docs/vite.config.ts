import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "path";
import { createRequire } from "module";

const APP = __dirname;

// Blindagem contra o node_modules do site. O repositório tem vue na raiz e, no
// build do CI, alguma resolução caiu lá dentro: o app React saía com o runtime do
// Vue embutido (__v_isVNode no bundle) e quebrava em runtime. Aqui o build falha
// na hora, dizendo quem importou o quê, em vez de publicar uma tela preta.
function soNodeModulesDoApp() {
  return {
    name: "vulcao-resolve-hermetico",
    enforce: "pre" as const,
    resolveId(source: string, importer?: string) {
      if (!importer || !source) return null;
      if (source.startsWith(".") || source.startsWith("/") || source.startsWith("\0")) return null;
      if (/^[a-z]+:/i.test(source)) return null;
      try {
        const alvo = createRequire(importer).resolve(source);
        if (!alvo.startsWith(APP + path.sep)) {
          throw new Error(
            `"${source}" (importado por ${path.relative(APP, importer)}) resolveu fora do app: ${alvo}. ` +
              "Provável node_modules do site; rode o build com as dependências do próprio app.",
          );
        }
      } catch (e) {
        if (e instanceof Error && e.message.includes("resolveu fora do app")) throw e;
        /* pacote virtual, alias ou não instalado: o Vite decide */
      }
      return null;
    },
    generateBundle(_opcoes: unknown, bundle: Record<string, { type: string; code?: string }>) {
      for (const [nome, arq] of Object.entries(bundle)) {
        if (arq.type === "chunk" && arq.code && arq.code.includes("__v_isVNode")) {
          this.error(`${nome} saiu com o runtime do Vue dentro; o app é React. Build abortado.`);
        }
      }
    },
  };
}

const docmostEditorExt = path.resolve(
  __dirname,
  "../docmost/packages/editor-ext/src",
);

export default defineConfig(({ mode }) => ({
  // em produção o suite é servido de pastas diferentes (/ferramentas/planilhas/app/,
  // /ferramentas/apresentacoes/app/, /ferramentas/docs-novo/app/), então os
  // caminhos dos assets são relativos: um build serve os três.
  base: mode === "production" ? "./" : "/",
  plugins: [soNodeModulesDoApp(), react()],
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
