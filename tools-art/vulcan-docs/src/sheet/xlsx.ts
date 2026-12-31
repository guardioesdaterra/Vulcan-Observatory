// Importação/exportação .xlsx com estilo completo, via ExcelJS.
// Vai e volta: negrito, itálico, sublinhado, riscado, cor da fonte, cor de
// fundo, bordas (por lado), alinhamento, formato de número, largura de coluna
// e células mescladas.
import {
  COLS,
  ROWS,
  formatNumber,
  literalValue,
  parseRef,
  refName,
  uid,
  type Cell,
  type NumFmt,
  type SheetData,
  type Style,
  type Val,
} from "./engine";

const ARGB = (hex?: string) => {
  if (!hex) return undefined;
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return { argb: "FF" + full.toUpperCase() };
};

const toHex = (argb?: { argb?: string } | string) => {
  const v = typeof argb === "string" ? argb : argb?.argb;
  if (!v) return undefined;
  return "#" + v.replace(/^FF/i, "").slice(-6).toLowerCase();
};

const toZ = (s?: Style): string | undefined => {
  if (!s?.numFmt) return undefined;
  const dec = s.dec ?? 2;
  const decPart = dec > 0 ? "." + "0".repeat(dec) : "";
  if (s.numFmt === "currency") return `"R$" #,##0${decPart}`;
  if (s.numFmt === "percent") return `0${decPart}%`;
  if (s.numFmt === "number") return `#,##0${decPart}`;
  if (s.numFmt === "text") return "@";
  return undefined;
};

const fromZ = (z?: string): { numFmt?: NumFmt; dec?: number } => {
  if (!z || z === "General") return {};
  const plain = z.replace(/\[[^\]]*\]/g, "").replace(/"[^"]*"/g, "");
  const m = /0(?:[.,](0+))?/.exec(plain);
  const dec = m?.[1] ? m[1].length : 0;
  if (/%/.test(plain)) return { numFmt: "percent", dec };
  if (/\$|R\$/.test(z)) return { numFmt: "currency", dec };
  if (/[#0]/.test(plain)) return { numFmt: "number", dec };
  return {};
};

const styleOf = (cell: ExcelJS.Cell): Style | undefined => {
  const s: Style = {};
  const f = cell.font;
  if (f) {
    if (f.bold) s.b = true;
    if (f.italic) s.i = true;
    if (f.underline) s.u = true;
    if (f.strike) s.strike = true;
    const c = toHex(f.color as never);
    if (c) s.color = c;
  }
  const fill = cell.fill as ExcelJS.FillPattern | undefined;
  if (fill && fill.type === "pattern" && fill.pattern === "solid") {
    const c = toHex(fill.fgColor as never);
    if (c) s.bg = c;
  }
  const b = cell.border;
  if (b) {
    const sides = {
      t: !!b.top,
      r: !!b.right,
      b: !!b.bottom,
      l: !!b.left,
    };
    if (sides.t || sides.r || sides.b || sides.l) {
      s.sides = sides;
      s.border = sides.t && sides.r && sides.b && sides.l ? "all" : "outline";
    }
  }
  const al = cell.alignment;
  if (al?.horizontal === "left" || al?.horizontal === "center" || al?.horizontal === "right") {
    s.align = al.horizontal;
  }
  const num = fromZ(cell.numFmt);
  if (num.numFmt) {
    s.numFmt = num.numFmt;
    s.dec = num.dec;
  }
  return Object.keys(s).length ? s : undefined;
};

const applyStyle = (cell: ExcelJS.Cell, s?: Style) => {
  if (!s) return;
  const font: Partial<ExcelJS.Font> = {};
  if (s.b) font.bold = true;
  if (s.i) font.italic = true;
  if (s.u) font.underline = true;
  if (s.strike) font.strike = true;
  const fc = ARGB(s.color);
  if (fc) font.color = fc;
  if (Object.keys(font).length) cell.font = font;

  const bg = ARGB(s.bg);
  if (bg) {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: bg };
  }

  const sides = s.sides ?? {
    t: s.border === "all",
    r: s.border === "all",
    b: s.border === "all",
    l: s.border === "all",
  };
  if (sides.t || sides.r || sides.b || sides.l) {
    const line: Partial<ExcelJS.Border> = { style: "thin", color: ARGB("#c9a99a") };
    cell.border = {
      top: sides.t ? line : undefined,
      right: sides.r ? line : undefined,
      bottom: sides.b ? line : undefined,
      left: sides.l ? line : undefined,
    };
  }

  if (s.align) cell.alignment = { horizontal: s.align, vertical: "middle", wrapText: false };
  const z = toZ(s);
  if (z) cell.numFmt = z;
};

const loadExcel = async () => {
  const mod = await import("exceljs/dist/exceljs.min.js");
  return (mod as { default: typeof import("exceljs") }).default;
};

export const exportXlsx = async (
  sheets: SheetData[],
  valueOf: (sheet: SheetData, r: number, c: number) => Val,
  fileName: string,
) => {
  const ExcelJS = await loadExcel();
  const wb = new ExcelJS.Workbook();
  wb.creator = "Vulcão Docs";
  wb.created = new Date();

  for (const sheet of sheets) {
    const ws = wb.addWorksheet(sheet.name.slice(0, 31), {
      views: [{ state: "frozen", ySplit: 0 }],
    });

    for (const [ref, cell] of Object.entries(sheet.cells)) {
      const pos = parseRef(ref);
      if (!pos || pos.r >= ROWS || pos.c >= COLS) continue;
      const raw = cell.v ?? "";
      const isFormula = raw.trim().startsWith("=");
      const computed = valueOf(sheet, pos.r, pos.c);
      const target = ws.getCell(ref);

      if (isFormula) {
        target.value = {
          formula: raw.trim().slice(1),
          result: typeof computed === "number" ? computed : typeof computed === "boolean" ? computed : String(computed),
        } as ExcelJS.CellFormulaValue;
      } else {
        const lit = literalValue(raw);
        target.value = lit as ExcelJS.CellValue;
      }
      applyStyle(target, cell.s);
    }

    // larguras
    for (const [col, px] of Object.entries(sheet.cols)) {
      const c = Number(col);
      ws.getColumn(c + 1).width = Math.max(4, Math.round(px / 7));
    }
    // mesclas
    for (const m of sheet.merges ?? []) {
      try {
        ws.mergeCells(m);
      } catch {
        /* intervalo inválido é ignorado */
      }
    }
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileName.replace(/\.xlsx$/i, "")}.xlsx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
};

export const importXlsx = async (file: File): Promise<SheetData[]> => {
  const data = await file.arrayBuffer();
  const ExcelJS = await loadExcel();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(data);
  const out: SheetData[] = [];

  wb.eachSheet((ws) => {
    const cells: Record<string, Cell> = {};
    const cols: Record<string, number> = {};

    ws.eachRow({ includeEmpty: false }, (row, r) => {
      row.eachCell({ includeEmpty: false }, (cell, c) => {
        if (r - 1 >= ROWS || c - 1 >= COLS) return;
        const ref = refName(r - 1, c - 1);
        const s = styleOf(cell);
        const f = (cell.value as ExcelJS.CellFormulaValue)?.formula;
        if (f) {
          cells[ref] = { v: "=" + f, ...(s ? { s } : {}) };
          return;
        }
        const v = cell.value;
        if (v == null) return;
        if (typeof v === "object" && "richText" in (v as object)) {
          const txt = (v as ExcelJS.CellRichTextValue).richText.map((t) => t.text).join("");
          if (txt) cells[ref] = { v: txt, ...(s ? { s } : {}) };
          return;
        }
        if (typeof v === "object" && "text" in (v as object)) {
          cells[ref] = { v: String((v as ExcelJS.CellHyperlinkValue).text), ...(s ? { s } : {}) };
          return;
        }
        if (typeof v === "object" && v instanceof Date) {
          cells[ref] = { v: v.toISOString().slice(0, 10), ...(s ? { s } : {}) };
          return;
        }
        if (v === "" ) return;
        cells[ref] = { v: String(v), ...(s ? { s } : {}) };
      });
    });

    ws.columns.forEach((col, i) => {
      const w = col?.width;
      if (w) cols[String(i)] = Math.round(w * 7);
    });

    const merges: string[] = [];
    // exceljs guarda as mesclas no modelo do worksheet
    const model = (ws as unknown as { model?: { merges?: string[] } }).model;
    for (const m of model?.merges ?? []) merges.push(m);

    out.push({ id: uid(), name: ws.name, cells, cols, merges });
  });

  return out.length ? out : [{ id: uid(), name: "Folha 1", cells: {}, cols: {} }];
};

export const csvOf = (sheet: SheetData, valueOf: (r: number, c: number) => Val) => {
  const lines: string[] = [];
  let maxR = 0;
  let maxC = 0;
  for (const ref of Object.keys(sheet.cells)) {
    const p = parseRef(ref);
    if (!p) continue;
    maxR = Math.max(maxR, p.r);
    maxC = Math.max(maxC, p.c);
  }
  for (let r = 0; r <= maxR; r++) {
    const row: string[] = [];
    for (let c = 0; c <= maxC; c++) {
      const cell = sheet.cells[refName(r, c)];
      const v = valueOf(r, c);
      const txt = typeof v === "number" ? formatNumber(v, cell?.s) : String(v ?? "");
      row.push(/[",;\n]/.test(txt) ? `"${txt.replace(/"/g, '""')}"` : txt);
    }
    lines.push(row.join(";"));
  }
  return lines.join("\n");
};
