// Exportações do Vulcão Docs. Cada formato parte de uma lista de blocos
// canônica (abaixo), gerada a partir do JSON do editor (TipTap).
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} from "docx";
import JSZip from "jszip";
import TurndownService from "turndown";
// @ts-expect-error plugin sem tipos
import { gfm } from "@joplin/turndown-plugin-gfm";

export type Run = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
  color?: string;
  bg?: string;
};

export type Block = (
  | { k: "h"; level: 1 | 2 | 3; runs: Run[] }
  | { k: "p"; runs: Run[] }
  | { k: "li"; ordered: boolean; checked?: boolean; runs: Run[] }
  | { k: "quote"; runs: Run[] }
  | { k: "code"; text: string }
  | { k: "callout"; runs: Run[] }
  | { k: "table"; rows: Run[][][] }
  | { k: "hr" }
) & { bg?: string };

type Node = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: Node[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
};

const runsOf = (nodes: Node[] = []): Run[] =>
  nodes.flatMap((n) => {
    if (n.type === "text") {
      const marks = n.marks ?? [];
      const types = marks.map((m) => m.type);
      const textStyle = marks.find((m) => m.type === "textStyle");
      const highlight = marks.find((m) => m.type === "highlight");
      return [
        {
          text: n.text ?? "",
          bold: types.includes("bold"),
          italic: types.includes("italic"),
          underline: types.includes("underline"),
          strike: types.includes("strike"),
          code: types.includes("code"),
          color: textStyle?.attrs?.color as string | undefined,
          bg: highlight?.attrs?.color as string | undefined,
        },
      ];
    }
    if (n.type === "hardBreak") return [{ text: "\n" }];
    return runsOf(n.content ?? []);
  });

export const blocksOf = (doc: Node): Block[] => {
  const out: Block[] = [];
  for (const n of doc.content ?? []) {
    const bg = (n.attrs?.bg as string | undefined) ?? undefined;
    switch (n.type) {
      case "heading":
        out.push({ k: "h", level: (n.attrs?.level as 1 | 2 | 3) ?? 1, runs: runsOf(n.content), bg });
        break;
      case "paragraph":
        out.push({ k: "p", runs: runsOf(n.content), bg });
        break;
      case "blockquote":
        out.push({ k: "quote", runs: runsOf(n.content), bg });
        break;
      case "codeBlock":
        out.push({ k: "code", text: (n.content ?? []).map((c) => c.text ?? "").join("") });
        break;
      case "callout":
        out.push({ k: "callout", runs: runsOf(n.content), bg });
        break;
      case "horizontalRule":
        out.push({ k: "hr" });
        break;
      case "bulletList":
      case "orderedList":
        for (const li of n.content ?? []) {
          out.push({
            k: "li",
            ordered: n.type === "orderedList",
            runs: runsOf(li.content),
            bg,
          });
        }
        break;
      case "taskList":
        for (const li of n.content ?? []) {
          out.push({
            k: "li",
            ordered: false,
            checked: li.attrs?.checked === true,
            runs: runsOf(li.content),
            bg,
          });
        }
        break;
      case "table": {
        const rows: Run[][][] = [];
        for (const row of n.content ?? []) {
          const cells: Run[][] = [];
          for (const cell of row.content ?? []) cells.push(runsOf(cell.content));
          rows.push(cells);
        }
        out.push({ k: "table", rows, bg });
        break;
      }
      default:
        if (n.content?.length) out.push({ k: "p", runs: runsOf(n.content) });
    }
  }
  return out;
};

const textOf = (runs: Run[]) => runs.map((r) => r.text).join("");

export const plainText = (blocks: Block[]) =>
  blocks
    .map((b) => {
      switch (b.k) {
        case "h":
          return textOf(b.runs).toUpperCase();
        case "p":
        case "quote":
        case "callout":
          return textOf(b.runs);
        case "li":
          return (b.ordered ? "1. " : b.checked === true ? "[x] " : b.checked === false ? "[ ] " : "• ") + textOf(b.runs);
        case "code":
          return b.text;
        case "table":
          return b.rows.map((r) => r.map(textOf).join(" | ")).join("\n");
        case "hr":
          return "—";
      }
    })
    .join("\n");

// ---------------- Markdown ----------------
const mdInline = (runs: Run[]) =>
  runs
    .map((r) => {
      let t = r.text;
      if (r.code) return "`" + t + "`";
      if (r.bold) t = `**${t}**`;
      if (r.italic) t = `*${t}*`;
      if (r.strike) t = `~~${t}~~`;
      return t;
    })
    .join("");

export const toMarkdown = (blocks: Block[], title: string) => {
  const parts: string[] = [`# ${title}`, ""];
  for (const b of blocks) {
    switch (b.k) {
      case "h":
        parts.push(`${"#".repeat(b.level)} ${mdInline(b.runs)}`, "");
        break;
      case "p":
        parts.push(mdInline(b.runs), "");
        break;
      case "li": {
        const next = blocks[blocks.indexOf(b) + 1];
        parts.push(
          (b.ordered ? "1." : b.checked === undefined ? "-" : b.checked ? "- [x]" : "- [ ]") +
            " " +
            mdInline(b.runs),
        );
        if (!next || next.k !== "li") parts.push("");
        break;
      }
      case "quote":
        parts.push(`> ${mdInline(b.runs)}`, "");
        break;
      case "callout":
        parts.push(`> **Aviso:** ${mdInline(b.runs)}`, "");
        break;
      case "code":
        parts.push("```", b.text, "```", "");
        break;
      case "table": {
        const head = b.rows[0]?.map((c) => mdInline(c)) ?? [];
        parts.push("| " + head.join(" | ") + " |");
        parts.push("| " + head.map(() => "---").join(" | ") + " |");
        for (const row of b.rows.slice(1)) parts.push("| " + row.map((c) => mdInline(c)).join(" | ") + " |");
        parts.push("");
        break;
      }
      case "hr":
        parts.push("---", "");
        break;
    }
  }
  return parts.join("\n").replace(/\n{3,}/g, "\n\n");
};

// ---------------- HTML ----------------
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const htmlInline = (runs: Run[]) =>
  runs
    .map((r) => {
      let t = esc(r.text).replace(/\n/g, "<br/>");
      if (r.code) t = `<code>${t}</code>`;
      if (r.bold) t = `<strong>${t}</strong>`;
      if (r.italic) t = `<em>${t}</em>`;
      if (r.underline) t = `<u>${t}</u>`;
      if (r.strike) t = `<s>${t}</s>`;
      if (r.color || r.bg) {
        const css = [r.color ? `color:${r.color}` : "", r.bg ? `background-color:${r.bg}` : ""]
          .filter(Boolean)
          .join(";");
        t = `<span style="${css}">${t}</span>`;
      }
      return t;
    })
    .join("");

export const toHtml = (blocks: Block[], title: string) => {
  const body: string[] = [
    `<div class="doc-eyebrow">Vulcão Docs</div>`,
    `<h1>${esc(title)}</h1>`,
  ];
  for (const b of blocks) {
    const chunk: string[] = [];
    switch (b.k) {
      case "h":
        chunk.push(`<h${b.level}>${htmlInline(b.runs)}</h${b.level}>`);
        break;
      case "p":
        chunk.push(`<p>${htmlInline(b.runs)}</p>`);
        break;
      case "li": {
        // marcador redondo em vez de caixinha quadrada
        const mark =
          b.checked === undefined
            ? b.ordered
              ? '<span class="num">1.</span>'
              : '<span class="dot"></span>'
            : `<span class="tick${b.checked ? " on" : ""}">${b.checked ? "✓" : ""}</span>`;
        chunk.push(`<p class="li">${mark}${htmlInline(b.runs)}</p>`);
        break;
      }
      case "quote":
        chunk.push(`<blockquote>${htmlInline(b.runs)}</blockquote>`);
        break;
      case "callout":
        chunk.push(`<aside class="callout">${htmlInline(b.runs)}</aside>`);
        break;
      case "code":
        chunk.push(`<pre><code>${esc(b.text)}</code></pre>`);
        break;
      case "table": {
        const [head, ...rest] = b.rows;
        chunk.push("<table>");
        if (head) chunk.push(`<thead><tr>${head.map((c) => `<th>${htmlInline(c)}</th>`).join("")}</tr></thead>`);
        chunk.push("<tbody>");
        for (const row of rest) chunk.push(`<tr>${row.map((c) => `<td>${htmlInline(c)}</td>`).join("")}</tr>`);
        chunk.push("</tbody></table>");
        break;
      }
      case "hr":
        chunk.push("<hr/>");
        break;
    }
    // fundo do bloco/seção: entra no próprio elemento, não num wrapper
    body.push(
      ...chunk.map((h, i) =>
        i === 0 && b.bg
          ? h.replace(/^<([a-zA-Z0-9]+)/, (_m, tag: string) => `<${tag} style="background-color:${b.bg}"`)
          : h,
      ),
    );
  }
  return body.join("\n");
};

const docCss = `
:root { color-scheme: dark; --acc:#ff4b1f; --ink:#f5efe8; --mut:#a8a09a; --hair:#3a3330; }
* { box-sizing: border-box; }
html, body { background:#0a0a0a; }
body { margin:0; padding: 56px 28px 72px; color:var(--ink);
  font-family:"Inter Tight", system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size:16.5px; line-height:1.75; -webkit-font-smoothing:antialiased; }
main { max-width: 700px; margin: 0 auto; }

.doc-eyebrow { display:flex; align-items:center; gap:10px; font-size:10.5px;
  letter-spacing:.22em; text-transform:uppercase; color:var(--acc); margin-bottom:18px; }
.doc-eyebrow::before { content:""; width:26px; height:1px; background:var(--acc); display:block; }

h1 { font-family:"Instrument Serif", Georgia, "Times New Roman", serif; font-weight:400;
  font-size:52px; line-height:1.03; letter-spacing:-.015em; margin:0 0 10px; color:#fff; }
h2 { font-family:"Instrument Serif", Georgia, serif; font-weight:400; font-size:30px;
  line-height:1.18; margin:40px 0 12px; color:#fff; }
h3 { font-family:"Instrument Serif", Georgia, serif; font-weight:400; font-size:22px;
  margin:30px 0 8px; color:#ffd9cc; }

p { margin:0 0 14px; }
h1 + p { font-size:19px; color:#e9e1da; }
strong { color:#fff; }
em { color:var(--acc); font-style:italic; }
a { color:var(--acc); text-decoration:none; border-bottom:1px solid rgba(255,75,31,.45); }

p.li { margin:0 0 8px; padding-left:2px; display:flex; align-items:flex-start; gap:10px; }
p.li .dot { flex:0 0 auto; width:7px; height:7px; border-radius:99px; margin-top:.62em;
  background:var(--acc); opacity:.85; }
p.li .num { flex:0 0 auto; font-variant-numeric:tabular-nums; color:var(--mut); }
p.li .tick { flex:0 0 auto; width:18px; height:18px; border-radius:7px; margin-top:.18em;
  display:inline-flex; align-items:center; justify-content:center; font-size:11px;
  background:rgba(255,255,255,.07); color:transparent; }
p.li .tick.on { background:var(--acc); color:#141110; font-weight:700; }

/* Nada de caixa com borda: separação por espaço, contraste e curvas. */
blockquote { margin:28px 0; padding:20px 26px; border:0; border-radius:20px;
  background:linear-gradient(135deg, rgba(255,75,31,.13), rgba(255,75,31,.04));
  font-family:"Instrument Serif", Georgia, serif; font-size:23px; line-height:1.42;
  color:#f3e9e1; letter-spacing:-.005em; }
blockquote p { margin:0; }

.callout { margin:26px 0; padding:20px 24px 20px 26px; border:0; border-radius:20px;
  background:linear-gradient(140deg, rgba(255,75,31,.16), rgba(255,75,31,.05) 70%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.05), 0 18px 40px rgba(0,0,0,.28);
  font-size:15.5px; color:#f6eee7; position:relative; }
.callout::before { content:""; position:absolute; left:10px; top:22px; bottom:22px; width:3px;
  border-radius:99px; background:linear-gradient(180deg, var(--acc), rgba(255,75,31,.25)); }
.callout p { margin:0; }

pre { margin:24px 0; padding:20px 22px; border:0; border-radius:18px;
  background:linear-gradient(180deg, #141110, #0e0c0b);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.04);
  color:#e8dfd7; overflow:auto;
  font-family:"JetBrains Mono", ui-monospace, SFMono-Regular, monospace; font-size:12.5px; line-height:1.65; }
code { font-family:"JetBrains Mono", ui-monospace, monospace; font-size:.88em;
  background:rgba(255,255,255,.07); padding:1px 6px; border-radius:7px; }
pre code { background:none; padding:0; }

/* Tabela sem grade: faixas arredondadas, nenhuma linha vertical. */
table { width:100%; border-collapse:separate; border-spacing:0; margin:26px 0; font-size:14.5px; }
thead th { text-align:left; font-weight:600; color:#ffd9cc; background:rgba(255,75,31,.16);
  padding:12px 16px; border:0; }
thead th:first-child { border-top-left-radius:14px; border-bottom-left-radius:14px; }
thead th:last-child { border-top-right-radius:14px; border-bottom-right-radius:14px; }
td { padding:12px 16px; border:0; vertical-align:top; color:#e9e1da; }
tbody tr:nth-child(odd) td { background:rgba(255,255,255,.035); }
tbody tr:nth-child(odd) td:first-child { border-top-left-radius:12px; border-bottom-left-radius:12px; }
tbody tr:nth-child(odd) td:last-child { border-top-right-radius:12px; border-bottom-right-radius:12px; }

hr { height:1px; border:0; margin:34px 0;
  background:linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent); }

/* bloco/seção pintado no editor: só o bloco inteiro ganha curva e respiro;
   marca de texto no meio da frase continua sendo marca, não caixa */
main > [style*="background-color"] { border-radius:14px; padding:10px 16px; }
mark { background:inherit; border-radius:5px; padding:.04em .22em;
  -webkit-box-decoration-break: clone; box-decoration-break: clone; }

@page { margin: 0; }
@media print {
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* margem vem do padding do body: o fundo cobre a folha inteira, sem
     retângulo de borda viva em volta do conteúdo */
  body { padding: 16mm 15mm; }
  h1,h2,h3,pre,table,blockquote,.callout { break-inside: avoid; }
  h2, h3 { break-after: avoid; }
  p { orphans:2; widows:2; }
}
`;

export const toHtmlDocument = (blocks: Block[], title: string, pageBg?: string | null) =>
  `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
<style>${docCss}</style>
</head>
<body${pageBg ? ` style="background:${pageBg}"` : ""}><main>
${toHtml(blocks, title)}
</main></body>
</html>`;

// ---------------- DOCX ----------------
const docxRuns = (runs: Run[]) =>
  runs.map(
    (r) =>
      new TextRun({
        text: r.text,
        bold: r.bold,
        italics: r.italic,
        underline: r.underline ? {} : undefined,
        strike: r.strike,
        font: r.code ? "Consolas" : undefined,
        color: r.color ? r.color.replace("#", "") : undefined,
        shading: r.bg
          ? { fill: r.bg.replace("#", ""), type: ShadingType.CLEAR, color: "auto" }
          : undefined,
      }),
  );

export const toDocx = async (blocks: Block[], title: string) => {
  const children: (Paragraph | Table)[] = [
    new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
  ];
  for (const b of blocks) {
    switch (b.k) {
      case "h":
        children.push(
          new Paragraph({
            children: docxRuns(b.runs),
            heading: [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][b.level - 1],
            shading: b.bg ? { fill: b.bg.replace("#", ""), type: ShadingType.CLEAR, color: "auto" } : undefined,
          }),
        );
        break;
      case "p":
        children.push(
          new Paragraph({
            children: docxRuns(b.runs),
            shading: b.bg ? { fill: b.bg.replace("#", ""), type: ShadingType.CLEAR, color: "auto" } : undefined,
          }),
        );
        break;
      case "li":
        children.push(
          new Paragraph({
            children: docxRuns(
              b.checked === undefined ? b.runs : [{ text: b.checked ? "☑ " : "☐ " }, ...b.runs],
            ),
            bullet: b.ordered ? undefined : { level: 0 },
            numbering: b.ordered ? { reference: "lista", level: 0 } : undefined,
            shading: b.bg ? { fill: b.bg.replace("#", ""), type: ShadingType.CLEAR, color: "auto" } : undefined,
          }),
        );
        break;
      case "quote":
        children.push(
          new Paragraph({
            children: docxRuns(b.runs),
            indent: { left: 400 },
            border: { left: { style: BorderStyle.SINGLE, size: 12, color: "FF4B1F", space: 8 } },
          }),
        );
        break;
      case "callout":
        children.push(
          new Paragraph({
            children: docxRuns(b.runs),
            shading: { fill: (b.bg ?? "#fbeae4").replace("#", ""), type: ShadingType.CLEAR, color: "auto" },
            border: { top: { style: BorderStyle.SINGLE, size: 4, color: "FF4B1F", space: 4 } },
          }),
        );
        break;
      case "code":
        for (const line of b.text.split("\n"))
          children.push(
            new Paragraph({
              children: [new TextRun({ text: line || " ", font: "Consolas", size: 20 })],
              shading: { fill: "F2F0EE" },
            }),
          );
        break;
      case "table":
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: b.rows.map(
              (row) =>
                new TableRow({
                  children: row.map(
                    (cell) =>
                      new TableCell({
                        children: [new Paragraph({ children: docxRuns(cell) })],
                      }),
                  ),
                }),
            ),
          }),
        );
        children.push(new Paragraph({ text: "" }));
        break;
      case "hr":
        children.push(new Paragraph({ text: "" }));
        break;
    }
  }

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "lista",
          levels: [{ level: 0, format: "decimal", text: "%1.", alignment: "start" }],
        },
      ],
    },
    sections: [{ properties: {}, children }],
  });
  return await Packer.toBlob(doc);
};

// ---------------- ODT ----------------
const odtParagraph = (style: string, runs: Run[], bg?: string) =>
  `<text:p text:style-name="${bg ? style + "_bg_" + bg.replace("#", "") : style}">${runs
    .map((r) => {
      let t = esc(r.text);
      if (r.bold) t = `<text:span text:style-name="Tbold">${t}</text:span>`;
      if (r.italic) t = `<text:span text:style-name="Titalic">${t}</text:span>`;
      if (r.code) t = `<text:span text:style-name="Tcode">${t}</text:span>`;
      if (r.color || r.bg) {
        const props = [
          r.color ? `fo:color="${r.color}"` : "",
          r.bg ? `fo:background-color="${r.bg}"` : "",
        ]
          .filter(Boolean)
          .join(" ");
        t = `<text:span text:style-name="Tcolor"><style:text-properties ${props}/>${t}</text:span>`;
      }
      return t;
    })
    .join("")}</text:p>`;

export const toOdt = async (blocks: Block[], title: string) => {
  const body: string[] = [`<text:h text:style-name="Title" text:outline-level="1">${esc(title)}</text:h>`];
  for (const b of blocks) {
    switch (b.k) {
      case "h":
        body.push(
          `<text:h text:style-name="Heading_20_${b.level}${b.bg ? "_bg_" + b.bg.replace("#", "") : ""}" text:outline-level="${b.level}">${esc(textOf(b.runs))}</text:h>`,
        );
        break;
      case "p":
        body.push(odtParagraph("Text_20_body", b.runs, b.bg));
        break;
      case "li":
        body.push(
          `<text:p text:style-name="${b.bg ? "Lista_bg_" + b.bg.replace("#", "") : "Lista"}">${b.ordered ? "1. " : b.checked === undefined ? "• " : b.checked ? "☑ " : "☐ "}${esc(textOf(b.runs))}</text:p>`,
        );
        break;
      case "quote":
        body.push(odtParagraph("Quote", b.runs, b.bg));
        break;
      case "callout":
        body.push(odtParagraph("Callout", b.runs, b.bg));
        break;
      case "code":
        for (const line of b.text.split("\n")) body.push(odtParagraph("Preformatted_20_Text", [{ text: line || " " }]));
        break;
      case "table": {
        body.push(`<table:table table:name="Tabela"><table:table-column table:number-columns-repeated="${b.rows[0]?.length ?? 1}"/>`);
        for (const row of b.rows) {
          body.push("<table:table-row>");
          for (const cell of row)
            body.push(`<table:table-cell office:value-type="string">${odtParagraph("Text_20_body", cell)}</table:table-cell>`);
          body.push("</table:table-row>");
        }
        body.push("</table:table>");
        break;
      }
      case "hr":
        body.push(`<text:p text:style-name="Text_20_body">—</text:p>`);
        break;
    }
  }

  // um estilo por cor de bloco usada: fundo de parágrafo de verdade no ODT
  const bgs = [...new Set(blocks.map((b) => b.bg).filter(Boolean))] as string[];
  const bgStyles = bgs
    .flatMap((c) => {
      const k = c.replace("#", "");
      const base = {
        Text_20_body: "Text_20_body",
        Lista: "Lista",
        Quote: "Quote",
        Callout: "Callout",
        Heading_20_1: "Heading_20_1",
        Heading_20_2: "Heading_20_2",
        Heading_20_3: "Heading_20_3",
      } as Record<string, string>;
      return Object.keys(base).map(
        (name) =>
          `<style:style style:name="${name}_bg_${k}" style:family="paragraph"><style:paragraph-properties fo:background-color="${c}" fo:padding="0.15cm"/></style:style>`,
      );
    })
    .join("\n");

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">
<office:automatic-styles>
<style:style style:name="Title" style:family="paragraph"><style:text-properties fo:font-size="24pt" fo:font-weight="bold"/></style:style>
<style:style style:name="Heading_20_1" style:family="paragraph"><style:text-properties fo:font-size="18pt" fo:font-weight="bold"/></style:style>
<style:style style:name="Heading_20_2" style:family="paragraph"><style:text-properties fo:font-size="15pt" fo:font-weight="bold"/></style:style>
<style:style style:name="Heading_20_3" style:family="paragraph"><style:text-properties fo:font-size="13pt" fo:font-weight="bold"/></style:style>
<style:style style:name="Text_20_body" style:family="paragraph"/>
<style:style style:name="Lista" style:family="paragraph"><style:paragraph-properties fo:margin-left="0.5cm"/></style:style>
<style:style style:name="Quote" style:family="paragraph"><style:paragraph-properties fo:margin-left="0.8cm" fo:border-left="0.06pt solid #ff4b1f" fo:padding-left="0.3cm"/><style:text-properties fo:font-style="italic"/></style:style>
<style:style style:name="Callout" style:family="paragraph"><style:paragraph-properties fo:background-color="#fbeae4" fo:padding="0.2cm" fo:border="0.06pt solid #ff4b1f"/></style:style>
<style:style style:name="Preformatted_20_Text" style:family="paragraph"><style:text-properties style:font-name="Liberation Mono" fo:font-family="monospace" fo:font-size="10pt"/></style:style>
<style:style style:name="Tbold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>
<style:style style:name="Titalic" style:family="text"><style:text-properties fo:font-style="italic"/></style:style>
<style:style style:name="Tcode" style:family="text"><style:text-properties fo:font-family="monospace"/></style:style>
${bgStyles}
</office:automatic-styles>
<office:body><office:text>
${body.join("\n")}
</office:text></office:body>
</office:document-content>`;

  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
<manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="application/vnd.oasis.opendocument.text"/>
<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
<manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
<manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;

  const styles = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.2"><office:styles/></office:document-styles>`;

  const meta = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" office:version="1.2">
<office:meta><dc:title>${esc(title)}</dc:title><dc:creator>Vulcão Docs</dc:creator></office:meta></office:document-meta>`;

  const zip = new JSZip();
  zip.file("mimetype", "application/vnd.oasis.opendocument.text", { compression: "STORE" });
  zip.file("content.xml", content);
  zip.file("styles.xml", styles);
  zip.file("meta.xml", meta);
  zip.folder("META-INF")!.file("manifest.xml", manifest);
  return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.oasis.opendocument.text" });
};

// ---------------- EPUB ----------------
export const toEpub = async (blocks: Block[], title: string) => {
  const body = toHtml(blocks, title);
  const xhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="pt-BR">
<head><meta charset="utf-8"/><title>${esc(title)}</title>
<link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>${body}</body></html>`;

  const css = `body{font-family:Georgia,serif;line-height:1.6;margin:1.2em;color:#111}
h1,h2,h3{font-family:Georgia,serif}
h1{font-size:1.8em}
blockquote{border-left:3px solid #c1440e;padding-left:.8em;color:#444;font-style:italic}
.callout{background:#fbeee8;border:0;padding:.8em 1em;border-radius:14px}
pre{background:#f4f2f0;padding:.8em;overflow:auto;font-size:.85em}
table{border-collapse:separate;border-spacing:0;width:100%}th{background:#f6e7df;padding:.5em .7em;border:0}td{padding:.5em .7em;border:0}tbody tr:nth-child(odd) td{background:#faf5f2}
th{background:#f0e6e2;text-align:left}
p.li{margin:.2em 0 .2em .6em}`;

  const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="pub-id">urn:uuid:${crypto.randomUUID()}</dc:identifier>
<dc:title>${esc(title)}</dc:title>
<dc:language>pt-BR</dc:language>
<dc:creator>Vulcão Docs</dc:creator>
<meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="content" href="content.xhtml" media-type="application/xhtml+xml"/>
<item id="css" href="style.css" media-type="text/css"/>
</manifest>
<spine><itemref idref="content"/></spine>
</package>`;

  const nav = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="pt-BR">
<head><meta charset="utf-8"/><title>${esc(title)}</title></head>
<body><nav epub:type="toc" id="toc"><h1>${esc(title)}</h1>
<ol><li><a href="content.xhtml">${esc(title)}</a></li></ol></nav></body></html>`;

  const container = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`;

  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.folder("META-INF")!.file("container.xml", container);
  const oebps = zip.folder("OEBPS")!;
  oebps.file("content.opf", opf);
  oebps.file("nav.xhtml", nav);
  oebps.file("content.xhtml", xhtml);
  oebps.file("style.css", css);
  return await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip" });
};

// ---------------- RTF ----------------
const rtfEsc = (s: string) =>
  s
    .replace(/[\\{}]/g, (m) => "\\" + m)
    .replace(/[^\x00-\x7F]/g, (ch) => `\\u${ch.charCodeAt(0)}?`)
    .replace(/\n/g, "\\line ");

export const toRtf = (blocks: Block[], title: string) => {
  const out: string[] = [
    "{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0 Calibri;}{\\f1 Georgia;}{\\f2 Consolas;}}",
    "\\viewkind4\\uc1",
    `\\pard\\sa200\\sl276\\slmult1\\f1\\fs48\\b ${rtfEsc(title)}\\b0\\f0\\fs22\\par`,
  ];
  for (const b of blocks) {
    const inline = (runs: Run[]) =>
      runs
        .map(
          (r) =>
            `${r.bold ? "\\b " : ""}${r.italic ? "\\i " : ""}${r.code ? "\\f2 " : ""}${rtfEsc(r.text)}${r.code ? "\\f0 " : ""}${r.italic ? "\\i0 " : ""}${r.bold ? "\\b0 " : ""}`,
        )
        .join("");
    switch (b.k) {
      case "h":
        out.push(`\\pard\\sa120\\f1\\fs${[36, 30, 26][b.level - 1]}\\b ${rtfEsc(textOf(b.runs))}\\b0\\f0\\fs22\\par`);
        break;
      case "p":
        out.push(`\\pard\\sa120 ${inline(b.runs)}\\par`);
        break;
      case "li":
        out.push(`\\pard\\li360\\sa60 ${b.ordered ? "1." : b.checked === undefined ? "\\bullet" : b.checked ? "\\u9745?" : "\\u9744?"} ${inline(b.runs)}\\par`);
        break;
      case "quote":
        out.push(`\\pard\\li720\\sa120\\i ${inline(b.runs)}\\i0\\par`);
        break;
      case "callout":
        out.push(`\\pard\\li360\\sa120\\highlight2 ${inline(b.runs)}\\highlight0\\par`);
        break;
      case "code":
        out.push(`\\pard\\f2\\fs18 ${rtfEsc(b.text).replace(/\n/g, "\\par ")}\\f0\\fs22\\par`);
        break;
      case "table":
        for (const row of b.rows)
          out.push(`\\trowd\\cellx3000\\cellx6000\\cellx9000 ${row.map((c) => `\\intbl ${inline(c)}\\cell `).join("")}\\row`);
        out.push("\\pard\\par");
        break;
      case "hr":
        out.push("\\pard\\brdrb\\brdrs\\brdrw10\\par");
        break;
    }
  }
  out.push("}");
  return out.join("\n");
};

// ---------------- LaTeX ----------------
const texEsc = (s: string) =>
  s
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");

const texInline = (runs: Run[]) =>
  runs
    .map((r) => {
      let t = texEsc(r.text);
      if (r.code) {
        const base = `\\texttt{${t}}`;
        return r.color ? `\\textcolor[HTML]{${r.color.replace("#", "").toUpperCase()}}{${base}}` : base;
      }
      if (r.bold) t = `\\textbf{${t}}`;
      if (r.italic) t = `\\emph{${t}}`;
      if (r.strike) t = `\\sout{${t}}`;
      if (r.bg) t = `\\colorbox[HTML]{${r.bg.replace("#", "").toUpperCase()}}{${t}}`;
      if (r.color) t = `\\textcolor[HTML]{${r.color.replace("#", "").toUpperCase()}}{${t}}`;
      return t;
    })
    .join("");

export const toLatex = (blocks: Block[], title: string) => {
  const out: string[] = [
    "\\documentclass[11pt,a4paper]{article}",
    "\\usepackage[utf8]{inputenc}",
    "\\usepackage[T1]{fontenc}",
    "\\usepackage[brazil]{babel}",
    "\\usepackage{graphicx}",
    "\\usepackage{booktabs}",
    "\\usepackage{amssymb}",
    "\\usepackage{xcolor}",
    "\\usepackage[normalem]{ulem}",
    "\\usepackage{hyperref}",
    "\\definecolor{vulcao}{HTML}{FF4B1F}",
    `\\title{${texEsc(title)}}`,
    "\\date{}",
    "\\begin{document}",
    "\\maketitle",
  ];
  for (const b of blocks) {
    switch (b.k) {
      case "h":
        out.push(
          ["\\section", "\\subsection", "\\subsubsection"][b.level - 1] + `{${texInline(b.runs)}}`,
        );
        break;
      case "p":
        out.push(texInline(b.runs), "");
        break;
      case "li":
        out.push(`\\noindent ${b.ordered ? "1." : b.checked === undefined ? "\\textbullet" : b.checked ? "$\\boxtimes$" : "$\\square$"} ${texInline(b.runs)}\\\\`);
        break;
      case "quote":
        out.push("\\begin{quote}", `\\itshape ${texInline(b.runs)}`, "\\end{quote}");
        break;
      case "callout":
        out.push(
          "\\begin{quote}",
          `\\colorbox{yellow!20}{\\parbox{0.92\\linewidth}{${texInline(b.runs)}}}`,
          "\\end{quote}",
        );
        break;
      case "code":
        out.push("\\begin{verbatim}", b.text, "\\end{verbatim}");
        break;
      case "table": {
        const cols = b.rows[0]?.length ?? 1;
        out.push(`\\begin{tabular}{${"l".repeat(cols)}}`, "\\toprule");
        b.rows.forEach((row, i) => {
          out.push(row.map((c) => texInline(c)).join(" & ") + " \\\\");
          if (i === 0) out.push("\\midrule");
        });
        out.push("\\bottomrule", "\\end{tabular}", "");
        break;
      }
      case "hr":
        out.push("\\vspace{1em}\\hrule\\vspace{1em}");
        break;
    }
  }
  out.push("\\end{document}");
  return out.join("\n");
};

// ---------------- CSV e JSON ----------------
export const toCsv = (blocks: Block[]) => {
  const rows = blocks.filter((b): b is Extract<Block, { k: "table" }> => b.k === "table");
  const lines: string[] = [];
  rows.forEach((t, i) => {
    if (i > 0) lines.push("");
    for (const row of t.rows) {
      lines.push(
        row
          .map((cell) => {
            const v = textOf(cell);
            return /[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
          })
          .join(";"),
      );
    }
  });
  return lines.join("\n");
};

// ---------------- download ----------------
export const download = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
};

export const fileBase = (title: string) =>
  title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "documento";

export const markdownFromHtml = (html: string) => {
  const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
  td.use(gfm);
  return td.turndown(html);
};
