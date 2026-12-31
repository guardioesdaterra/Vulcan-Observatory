import { useState } from "react";
import {
  IconDownload,
  IconFileTypePdf,
  IconFileTypeDocx,
  IconMarkdown,
  IconCode,
  IconFileText,
  IconBook,
  IconFileDescription,
  IconMath,
  IconTable,
  IconBraces,
  IconPrinter,
} from "@tabler/icons-react";
import {
  blocksOf,
  download,
  fileBase,
  plainText,
  toCsv,
  toDocx,
  toEpub,
  toHtmlDocument,
  toLatex,
  toMarkdown,
  toOdt,
  toRtf,
} from "./exports";

type Props = {
  title: string;
  getJson: () => unknown;
  getHtml: () => string;
  pageBg?: string | null;
};

export default function ExportMenu({ title, getJson, getHtml, pageBg }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const base = fileBase(title);

  const run = async (label: string, fn: () => void | Promise<void>) => {
    setBusy(label);
    try {
      await fn();
    } finally {
      setBusy(null);
      setOpen(false);
    }
  };

  const blocks = () => blocksOf(getJson() as never);

  const items: { key: string; label: string; icon: React.ReactNode; go: () => void | Promise<void> }[] = [
    {
      key: "pdf",
      label: "PDF",
      icon: <IconFileTypePdf size={16} />,
      go: () => {
        const w = window.open("", "_blank");
        if (!w) return;
        w.document.write(toHtmlDocument(blocks(), title, pageBg));
        w.document.close();
        w.focus();
        setTimeout(() => w.print(), 400);
      },
    },
    {
      key: "docx",
      label: "Word (.docx)",
      icon: <IconFileTypeDocx size={16} />,
      go: async () => download(await toDocx(blocks(), title), `${base}.docx`),
    },
    {
      key: "odt",
      label: "OpenDocument (.odt)",
      icon: <IconFileDescription size={16} />,
      go: async () => download(await toOdt(blocks(), title), `${base}.odt`),
    },
    {
      key: "epub",
      label: "EPUB",
      icon: <IconBook size={16} />,
      go: async () => download(await toEpub(blocks(), title), `${base}.epub`),
    },
    {
      key: "rtf",
      label: "RTF",
      icon: <IconFileText size={16} />,
      go: () => download(new Blob([toRtf(blocks(), title)], { type: "application/rtf" }), `${base}.rtf`),
    },
    {
      key: "tex",
      label: "LaTeX (.tex)",
      icon: <IconMath size={16} />,
      go: () => download(new Blob([toLatex(blocks(), title)], { type: "application/x-tex" }), `${base}.tex`),
    },
    {
      key: "md",
      label: "Markdown",
      icon: <IconMarkdown size={16} />,
      go: () =>
        download(new Blob([toMarkdown(blocks(), title)], { type: "text/markdown;charset=utf-8" }), `${base}.md`),
    },
    {
      key: "html",
      label: "HTML",
      icon: <IconCode size={16} />,
      go: () =>
        download(
          new Blob([toHtmlDocument(blocks(), title, pageBg)], { type: "text/html;charset=utf-8" }),
          `${base}.html`,
        ),
    },
    {
      key: "txt",
      label: "Texto (.txt)",
      icon: <IconFileText size={16} />,
      go: () => download(new Blob([plainText(blocks())], { type: "text/plain;charset=utf-8" }), `${base}.txt`),
    },
    {
      key: "csv",
      label: "CSV das tabelas",
      icon: <IconTable size={16} />,
      go: () => download(new Blob([toCsv(blocks())], { type: "text/csv;charset=utf-8" }), `${base}.csv`),
    },
    {
      key: "json",
      label: "JSON do editor",
      icon: <IconBraces size={16} />,
      go: () =>
        download(
          new Blob([JSON.stringify(getJson(), null, 2)], { type: "application/json" }),
          `${base}.json`,
        ),
    },
  ];

  return (
    <div className="export">
      <button className="ghost-btn" onClick={() => setOpen((v) => !v)} disabled={!!busy}>
        <IconDownload size={14} /> {busy ? "Gerando…" : "Exportar"}
      </button>
      {open && (
        <>
          <div className="export-scrim" onClick={() => setOpen(false)} />
          <div className="export-menu" role="menu">
            <div className="export-head">Exportar “{title}”</div>
            {items.map((it) => (
              <button
                key={it.key}
                className="export-item"
                onClick={() => run(it.label, it.go)}
                role="menuitem"
              >
                {it.icon}
                <span>{it.label}</span>
                {it.key === "pdf" && <i>imprimir / salvar PDF</i>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export const printHint = (
  <span className="print-hint">
    <IconPrinter size={12} /> escolha “Salvar como PDF”
  </span>
);
