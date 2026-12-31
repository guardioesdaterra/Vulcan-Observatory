import { useState } from "react";
import App from "./App";
import Sheet from "./sheet/Sheet";
import Slides from "./slides/Slides";

type Tool = "docs" | "sheet" | "slides";

// A rota decide qual ferramenta abre: /ferramentas/planilhas/, /ferramentas/apresentacoes/
// e /ferramentas/ (ou /ferramentas/docs/) para os documentos. Sem servidor: é só o caminho.
const fromPath = (): Tool => {
  if (typeof window === "undefined") return "docs";
  // ?tool= é o caminho normal (as três páginas do site apontam para a mesma pasta
  // publicada); o caminho fica como reserva para quem abrir /ferramentas/<nome>/.
  const q = new URLSearchParams(window.location.search).get("tool");
  if (q) {
    const t = q.toLowerCase();
    if (t.startsWith("planilha") || t === "sheet") return "sheet";
    if (t.startsWith("apresenta") || t === "slides") return "slides";
    return "docs";
  }
  const p = window.location.pathname.toLowerCase();
  if (p.includes("planilha")) return "sheet";
  if (p.includes("apresenta")) return "slides";
  return "docs";
};

// ?embed=1: quem hospeda (a página do site) já desenha o cabeçalho do Vulcão,
// então o app entrega só o workspace e guarda as funções da barra dentro dele.
// Mesma convenção do app de Docs: o parâmetro vira uma classe no <html>.
const isEmbed = () => {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search);
  const on = q.has("embed") && q.get("embed") !== "0";
  if (on) document.documentElement.classList.add("embed");
  return on;
};

export default function Root() {
  const [tool, setTool] = useState<Tool>(fromPath);
  const [embed] = useState(isEmbed);
  if (tool === "docs") {
    return (
      <App
        embed={embed}
        onOpenSheet={() => setTool("sheet")}
        onOpenSlides={() => setTool("slides")}
      />
    );
  }
  if (tool === "slides") return <Slides embed={embed} onOpenDocs={() => setTool("docs")} />;
  return (
    <Sheet
      embed={embed}
      onOpenDocs={() => setTool("docs")}
      onOpenSlides={() => setTool("slides")}
    />
  );
}
