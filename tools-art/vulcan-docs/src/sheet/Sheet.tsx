import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  IconBold,
  IconItalic,
  IconUnderline,
  IconStrikethrough,
  IconAlignLeft,
  IconAlignCenter,
  IconAlignRight,
  IconCurrencyReal,
  IconPercentage,
  IconDecimal,
  IconBorderAll,
  IconBorderOuter,
  IconBorderNone,
  IconDroplet,
  IconBaseline,
  IconTrash,
  IconArrowBackUp,
  IconArrowForwardUp,
  IconPlus,
  IconFileText,
  IconTable,
  IconPresentation,
  IconChevronDown,
  IconChevronRight,
  IconCheck,
  IconDots,
  IconUsers,
  IconShare3,
  IconMenu2,
  IconUpload,
  IconDownload,
  IconFileSpreadsheet,
} from "@tabler/icons-react";
import {
  COLS,
  Engine,
  ROWS,
  colName,
  formatValue,
  parseRef,
  refName,
  uid,
  type Cell,
  type SheetData,
  type Style,
} from "./engine";
import { exportXlsx, importXlsx } from "./xlsx";
import WolfMark from "../WolfMark";
import "./sheet.css";

const VISIBLE_ROWS = 120;
const STORE_KEY = "vulcao.sheet.v1";

const s = (st: Style): Style => st;

const sampleSheets = (): SheetData[] => {
  const orc: Record<string, Cell> = {};
  const put = (ref: string, v: string, st?: Style) => {
    orc[ref] = { v, ...(st ? { s: st } : {}) };
  };
  put("A1", "Orçamento do Jornal — janeiro", s({ b: true, color: "#0a0a0a", bg: "#ff4b1f" }));
  ["Item", "Previsto", "Real", "Diferença", "% do total"].forEach((h, i) => {
    put(`${colName(i)}3`, h, s({ b: true, bg: "#241f1c", border: "all" }));
  });
  const rows: [string, number, number][] = [
    ["Impressão", 4200, 4380],
    ["Diagramação", 1800, 1800],
    ["Fotografia", 1200, 950],
    ["Distribuição", 900, 1120],
    ["Site e hospedagem", 0, 350],
  ];
  rows.forEach(([name, prev, real], i) => {
    const r = 4 + i;
    put(`A${r}`, name);
    put(`B${r}`, String(prev), s({ numFmt: "currency" }));
    put(`C${r}`, String(real), s({ numFmt: "currency" }));
    put(`D${r}`, `=C${r}-B${r}`, s({ numFmt: "currency" }));
    put(`E${r}`, `=C${r}/$C$10`, s({ numFmt: "percent", dec: 1 }));
  });
  put("A10", "Total", s({ b: true, border: "all" }));
  put("B10", "=SUM(B4:B8)", s({ b: true, numFmt: "currency", border: "all" }));
  put("C10", "=SUM(C4:C8)", s({ b: true, numFmt: "currency", border: "all" }));
  put("D10", "=C10-B10", s({ b: true, numFmt: "currency", border: "all" }));
  put("E10", "=SUM(E4:E8)", s({ b: true, numFmt: "percent", dec: 1, border: "all" }));
  put("A12", "Saldo do mês", s({ b: true }));
  put("B12", "=B10-C10", s({ numFmt: "currency", color: "#5fd08f" }));
  put("A14", "Fontes: notas de fornecedor e comprovantes no R2.", s({ i: true, color: "#a8a09a" }));

  const cron: Record<string, Cell> = {};
  const cput = (ref: string, v: string, st?: Style) => {
    cron[ref] = { v, ...(st ? { s: st } : {}) };
  };
  cput("A1", "Cronograma de fechamento", s({ b: true, color: "#0a0a0a", bg: "#ff4b1f" }));
  ["Etapa", "Responsável", "Entrega", "Situação"].forEach((h, i) => {
    cput(`${colName(i)}3`, h, s({ b: true, bg: "#241f1c", border: "all" }));
  });
  const cronRows: [string, string, string, string][] = [
    ["Fechamento de pauta", "Clara", "05/01/2027", "pronto"],
    ["Revisão de texto", "Joca", "08/01/2027", "em andamento"],
    ["Impressão", "Gráfica", "12/01/2027", "aguardando"],
    ["Distribuição", "Equipe", "14/01/2027", "aguardando"],
  ];
  cronRows.forEach(([a, b, c, d], i) => {
    const r = 4 + i;
    cput(`A${r}`, a);
    cput(`B${r}`, b);
    cput(`C${r}`, c);
    cput(`D${r}`, d);
  });
  cput("A9", "Etapas listadas", s({ b: true }));
  cput("B9", "=COUNTA(A4:A7)");

  return [
    {
      id: uid(),
      name: "Orçamento",
      cells: orc,
      cols: { "0": 230, "1": 130, "2": 130, "3": 130, "4": 120 },
    },
    {
      id: uid(),
      name: "Cronograma",
      cells: cron,
      cols: { "0": 230, "1": 150, "2": 130, "3": 160 },
    },
  ];
};

type Pos = { r: number; c: number };
type Sel = { anchor: Pos; focus: Pos };

const norm = (sel: Sel) => ({
  r1: Math.min(sel.anchor.r, sel.focus.r),
  r2: Math.max(sel.anchor.r, sel.focus.r),
  c1: Math.min(sel.anchor.c, sel.focus.c),
  c2: Math.max(sel.anchor.c, sel.focus.c),
});

const inRange = (p: Pos, sel: Sel) => {
  const { r1, r2, c1, c2 } = norm(sel);
  return p.r >= r1 && p.r <= r2 && p.c >= c1 && p.c <= c2;
};

// App novo abre vazio: uma aba, sem números de exemplo.
const blankSheets = (): SheetData[] => [
  { id: uid(), name: "Planilha 1", cells: {}, cols: {} },
];

export default function Sheet({
  embed = false,
  onOpenDocs,
  onOpenSlides,
}: {
  embed?: boolean;
  onOpenDocs: () => void;
  onOpenSlides?: () => void;
}) {
  const [sheets, setSheets] = useState<SheetData[]>(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw) as SheetData[];
    } catch {
      /* ignora */
    }
    return blankSheets();
  });
  const [activeId, setActiveId] = useState(sheets[0].id);
  const [sel, setSel] = useState<Sel>({ anchor: { r: 0, c: 0 }, focus: { r: 0, c: 0 } });
  const [editing, setEditing] = useState<{ r: number; c: number; draft: string; fromKey: boolean } | null>(null);
  const [version, setVersion] = useState(0);
  const [history, setHistory] = useState<SheetData[][]>([]);
  const [future, setFuture] = useState<SheetData[][]>([]);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [sidebar, setSidebar] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const on = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // A grade rola na horizontal. Em tela estreita a coluna C fica fora do quadro,
  // então a borda direita ganha faixa e botão enquanto houver coluna escondida.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const upd = () => {
      const more = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setMoreRight(more);
      if (!more) {
        setNextCol(null);
        return;
      }
      // letra da primeira coluna que ainda começa fora do quadro
      const edge = el.scrollLeft + el.clientWidth;
      let name: string | null = null;
      el.querySelectorAll<HTMLElement>(".sh-colhead").forEach((h) => {
        // a primeira coluna que não aparece inteira (a C cortada, por exemplo)
        if (!name && h.offsetLeft + h.offsetWidth > edge + 1) name = h.textContent;
      });
      setNextCol(name);
    };
    upd();
    el.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", upd);
      window.removeEventListener("resize", upd);
      ro.disconnect();
    };
  }, []);
  const [toast, setToast] = useState<string | null>(null);
  // embed: a barra do app sai de cena e o menu abaixo leva as mesmas funções
  // (arquivos, renomear, salvar, créditos) para dentro do workspace.
  const [embedMenu, setEmbedMenu] = useState(false);
  const [embedRename, setEmbedRename] = useState(false);
  const [embedCredits, setEmbedCredits] = useState(false);
  const [moreRight, setMoreRight] = useState(false);
  const [nextCol, setNextCol] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragging = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const formulaRef = useRef<HTMLInputElement>(null);

  const active = sheets.find((x) => x.id === activeId) ?? sheets[0];
  const selRect = norm(sel);
  const activePos = sel.anchor;
  const activeCell = active.cells[refName(activePos.r, activePos.c)];
  const single = selRect.r1 === selRect.r2 && selRect.c1 === selRect.c2;

  const engine = useMemo(() => {
    const e = new Engine((r, c) => active.cells[refName(r, c)]);
    return e;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, version, active]);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(sheets));
    } catch {
      /* ignora */
    }
  }, [sheets]);

  useEffect(() => {
    const up = () => (dragging.current = false);
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, []);

  const pushHistory = useCallback(
    (prev: SheetData[]) => {
      setHistory((h) => [...h.slice(-49), JSON.parse(JSON.stringify(prev))]);
      setFuture([]);
    },
    [],
  );

  const update = useCallback(
    (fn: (draft: SheetData[]) => SheetData[]) => {
      setSheets((prev) => {
        pushHistory(prev);
        return fn(JSON.parse(JSON.stringify(prev)));
      });
      setVersion((v) => v + 1);
    },
    [pushHistory],
  );

  const setCell = useCallback(
    (r: number, c: number, raw: string, style?: Style) => {
      update((draft) => {
        const sh = draft.find((x) => x.id === activeId)!;
        const ref = refName(r, c);
        const prev = sh.cells[ref];
        if (raw === "" && !style && !prev?.s) delete sh.cells[ref];
        else sh.cells[ref] = { v: raw, s: style ?? prev?.s };
        return draft;
      });
    },
    [activeId, update],
  );

  const applyStyle = useCallback(
    (patch: Style) => {
      update((draft) => {
        const sh = draft.find((x) => x.id === activeId)!;
        for (let r = selRect.r1; r <= selRect.r2; r++) {
          for (let c = selRect.c1; c <= selRect.c2; c++) {
            const ref = refName(r, c);
            const cell = sh.cells[ref] ?? {};
            sh.cells[ref] = { v: cell.v ?? "", s: { ...cell.s, ...patch } };
          }
        }
        return draft;
      });
    },
    [activeId, selRect, update],
  );

  const clearSel = useCallback(() => {
    update((draft) => {
      const sh = draft.find((x) => x.id === activeId)!;
      for (let r = selRect.r1; r <= selRect.r2; r++)
        for (let c = selRect.c1; c <= selRect.c2; c++) delete sh.cells[refName(r, c)];
      return draft;
    });
  }, [activeId, selRect, update]);

  const undo = () => {
    setHistory((h) => {
      if (!h.length) return h;
      const prev = h[h.length - 1];
      setFuture((f) => [JSON.parse(JSON.stringify(sheets)), ...f].slice(0, 50));
      setSheets(prev);
      setVersion((v) => v + 1);
      return h.slice(0, -1);
    });
  };

  const redo = () => {
    setFuture((f) => {
      if (!f.length) return f;
      setHistory((h) => [...h, JSON.parse(JSON.stringify(sheets))]);
      setSheets(f[0]);
      setVersion((v) => v + 1);
      return f.slice(1);
    });
  };

  const commitEdit = (move: "down" | "right" | "none" = "down") => {
    if (!editing) return;
    setCell(editing.r, editing.c, editing.draft);
    const { r, c } = editing;
    setEditing(null);
    if (move === "down") setSel({ anchor: { r: Math.min(r + 1, ROWS - 1), c }, focus: { r: Math.min(r + 1, ROWS - 1), c } });
    if (move === "right") setSel({ anchor: { r, c: Math.min(c + 1, COLS - 1) }, focus: { r, c: Math.min(c + 1, COLS - 1) } });
    gridRef.current?.focus();
  };

  const startEdit = (r: number, c: number, initial?: string) => {
    const raw = active.cells[refName(r, c)]?.v ?? "";
    setEditing({ r, c, draft: initial ?? raw, fromKey: initial != null });
    setSel({ anchor: { r, c }, focus: { r, c } });
  };

  const move = (dr: number, dc: number, extend = false) => {
    const p = extend ? sel.focus : sel.anchor;
    const next = { r: Math.max(0, Math.min(ROWS - 1, p.r + dr)), c: Math.max(0, Math.min(COLS - 1, p.c + dc)) };
    if (extend) setSel({ anchor: sel.anchor, focus: next });
    else setSel({ anchor: next, focus: next });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (editing) {
      if (e.key === "Enter") {
        e.preventDefault();
        commitEdit("down");
      } else if (e.key === "Tab") {
        e.preventDefault();
        commitEdit("right");
      } else if (e.key === "Escape") {
        e.preventDefault();
        setEditing(null);
      }
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      e.shiftKey ? redo() : undo();
      return;
    }
    if (mod && e.key.toLowerCase() === "c") {
      const lines: string[] = [];
      for (let r = selRect.r1; r <= selRect.r2; r++) {
        const row: string[] = [];
        for (let c = selRect.c1; c <= selRect.c2; c++)
          row.push(formatValue(engine.value(r, c), active.cells[refName(r, c)]?.s));
        lines.push(row.join("\t"));
      }
      navigator.clipboard?.writeText(lines.join("\n"));
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1, 0, e.shiftKey);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1, 0, e.shiftKey);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      move(0, 1, e.shiftKey);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      move(0, -1, e.shiftKey);
    } else if (e.key === "Tab") {
      e.preventDefault();
      move(0, e.shiftKey ? -1 : 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      startEdit(sel.anchor.r, sel.anchor.c);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      clearSel();
    } else if (e.key === "F2") {
      e.preventDefault();
      startEdit(sel.anchor.r, sel.anchor.c);
    } else if (!mod && e.key.length === 1) {
      e.preventDefault();
      startEdit(sel.anchor.r, sel.anchor.c, e.key);
    }
  };

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const doExport = async () => {
    const engines = new Map(
      sheets.map((sh) => [sh.id, new Engine((r, c) => sh.cells[refName(r, c)])]),
    );
    await exportXlsx(sheets, (sh, r, c) => engines.get(sh.id)!.value(r, c), active.name);
    flash(`Exportado: ${active.name}.xlsx`);
  };

  const doImport = async (file: File) => {
    try {
      const imported = await importXlsx(file);
      update(() => imported);
      setActiveId(imported[0].id);
      setSel({ anchor: { r: 0, c: 0 }, focus: { r: 0, c: 0 } });
      setVersion((v) => v + 1);
      flash(`Aberto: ${file.name} (${imported.length} ${imported.length === 1 ? "aba" : "abas"})`);
    } catch {
      flash("Não consegui abrir esse arquivo");
    }
  };

  const addSheet = () => {
    const id = uid();
    update((draft) => [...draft, { id, name: `Folha ${draft.length + 1}`, cells: {}, cols: {} }]);
    setActiveId(id);
  };

  const mergeIndex = useMemo(() => {
    const map = new Map<string, { w: number; h: number; isAnchor: boolean }>();
    for (const m of active.merges ?? []) {
      const [a, b] = m.split(":");
      const p1 = parseRef(a);
      const p2 = parseRef(b ?? a);
      if (!p1 || !p2) continue;
      for (let r = p1.r; r <= p2.r; r++)
        for (let c = p1.c; c <= p2.c; c++)
          map.set(refName(r, c), {
            w: p2.c - p1.c + 1,
            h: p2.r - p1.r + 1,
            isAnchor: r === p1.r && c === p1.c,
          });
    }
    return map;
  }, [active]);

  const toggleMerge = () => {
    const a = refName(selRect.r1, selRect.c1);
    const b = refName(selRect.r2, selRect.c2);
    if (a === b) return;
    const range = `${a}:${b}`;
    update((draft) => {
      const sh = draft.find((x) => x.id === activeId)!;
      const list = sh.merges ?? [];
      const inside = list.find((m) => m === range);
      sh.merges = inside ? list.filter((m) => m !== range) : [...list, range];
      return draft;
    });
  };

  const colWidth = (c: number) => {
    const stored = active.cols[String(c)];
    if (isMobile) {
      const cap = c === 0 ? 176 : 134;
      return Math.min(stored ?? cap, cap);
    }
    return stored ?? 116;
  };

  const gridStyle = {
    gridTemplateColumns: `46px ${Array.from({ length: COLS }, (_, c) => `${colWidth(c)}px`).join(" ")}`,
  } as React.CSSProperties;

  const cellStyle = (cell?: Cell): React.CSSProperties => {
    const st = cell?.s;
    if (!st) return {};
    return {
      fontWeight: st.b ? 700 : undefined,
      fontStyle: st.i ? "italic" : undefined,
      textDecoration: [st.u ? "underline" : "", st.strike ? "line-through" : ""].filter(Boolean).join(" ") || undefined,
      textAlign: st.align,
      color: st.color,
      background: st.bg,
      border: st.border === "all" ? "1px solid rgba(255,75,31,.55)" : st.border === "outline" ? undefined : undefined,
      boxShadow: st.border === "outline" ? "inset 0 0 0 1px rgba(255,75,31,.7)" : undefined,
    };
  };

  const rowNodes: React.ReactNode[] = [];
  rowNodes.push(<div key="corner" className="sh-corner" />);
  for (let c = 0; c < COLS; c++) {
    rowNodes.push(
      <div key={`h${c}`} className={"sh-colhead" + (c >= selRect.c1 && c <= selRect.c2 ? " on" : "")}>
        {colName(c)}
      </div>,
    );
  }
  for (let r = 0; r < VISIBLE_ROWS; r++) {
    rowNodes.push(
      <div key={`rh${r}`} className={"sh-rowhead" + (r >= selRect.r1 && r <= selRect.r2 ? " on" : "")}>
        {r + 1}
      </div>,
    );
    for (let c = 0; c < COLS; c++) {
      const ref = refName(r, c);
      const cell = active.cells[ref];
      const isActive = activePos.r === r && activePos.c === c;
      const selected = inRange({ r, c }, sel);
      const isEditing = editing && editing.r === r && editing.c === c;
      const v = engine.value(r, c);
      const merge = mergeIndex.get(ref);
      if (merge && !merge.isAnchor) continue;
      rowNodes.push(
        <div
          key={ref}
          className={"sh-cell" + (typeof v === "number" && !cell?.s?.align ? " num" : "") + (selected ? " sel" : "") + (isActive ? " act" : "")}
          style={{
            ...cellStyle(cell),
            ...(merge ? { gridColumn: `span ${merge.w}`, gridRow: `span ${merge.h}`, zIndex: 1 } : {}),
          }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            dragging.current = true;
            if (editing) commitEdit("none");
            setSel({ anchor: { r, c }, focus: { r, c } });
            gridRef.current?.focus();
          }}
          onPointerEnter={() => {
            if (dragging.current) setSel((p) => ({ anchor: p.anchor, focus: { r, c } }));
          }}
          onDoubleClick={() => startEdit(r, c)}
        >
          {isEditing ? (
            <input
              className="sh-input"
              autoFocus
              value={editing!.draft}
              onChange={(e) => setEditing({ ...editing!, draft: e.target.value })}
              onBlur={() => commitEdit("none")}
              onKeyDown={onKeyDown}
            />
          ) : (
            <span className="sh-val">{formatValue(v, cell?.s)}</span>
          )}
        </div>,
      );
    }
  }

  return (
    <div className="sh-shell">
      <aside className={"sh-side" + (sidebar ? " open" : "")}>
        <div className="ws">
          <WolfMark size={22} />
          <span className="ws-name">Vulcão Ferramentas</span>
          <IconChevronDown size={14} className="ws-caret" />
        </div>
        <div className="sh-tools">
          <button className="sh-tool" onClick={onOpenDocs}>
            <IconFileText size={16} /> Docs
          </button>
          <button className="sh-tool on">
            <IconTable size={16} /> Planilhas
          </button>
          <button className="sh-tool" onClick={onOpenSlides}>
            <IconPresentation size={16} /> Apresentações
          </button>
        </div>
        <div className="space-head">
          <span>Arquivos</span>
          <IconPlus size={14} />
        </div>
        <div className="sh-files">
          {sheets.map((sh) => (
            <div
              key={sh.id}
              className={"tree-row" + (sh.id === activeId ? " active" : "")}
              onClick={() => setActiveId(sh.id)}
              onDoubleClick={() => setRenaming(sh.id)}
              role="button"
              tabIndex={0}
            >
              <span className="tree-icon">
                <IconTable size={15} />
              </span>
              {renaming === sh.id ? (
                <input
                  className="sh-rename"
                  autoFocus
                  defaultValue={sh.name}
                  onBlur={(e) => {
                    const name = e.target.value.trim() || sh.name;
                    update((d) => d.map((x) => (x.id === sh.id ? { ...x, name } : x)));
                    setRenaming(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  }}
                />
              ) : (
                <span className="tree-label">{sh.name}</span>
              )}
            </div>
          ))}
        </div>
        <div className="side-foot">
          <a className="credits" href="#creditos">
            Créditos e licenças
          </a>
          <div className="me anonymous">
            <span className="avatar">?</span>
            <div>
              <b>Visitante</b>
              <small>salvo neste aparelho</small>
            </div>
          </div>
        </div>
      </aside>
      {sidebar && <div className="scrim" onClick={() => setSidebar(false)} />}

      <main className="sh-main">
        {embed && (
          <div className="sh-embedbar">
            <button
              className="sh-embed-files"
              onClick={() => setEmbedMenu((v) => !v)}
              aria-expanded={embedMenu}
              aria-label="Arquivos"
            >
              <IconMenu2 size={15} />
              <span>Arquivos</span>
            </button>
            {embedRename ? (
              <input
                className="sh-embed-name"
                autoFocus
                defaultValue={active.name}
                onBlur={(e) => {
                  const name = e.target.value.trim() || active.name;
                  update((d) => d.map((x) => (x.id === activeId ? { ...x, name } : x)));
                  setEmbedRename(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  if (e.key === "Escape") setEmbedRename(false);
                }}
              />
            ) : (
              <button
                className="sh-embed-title"
                onClick={() => setEmbedRename(true)}
                title="Renomear planilha"
              >
                {active.name}
              </button>
            )}
            <span className="sh-embed-save">
              <IconCheck size={12} /> Salvo neste aparelho
            </span>
            {embedMenu && (
              <>
                <div className="sh-embed-scrim" onClick={() => setEmbedMenu(false)} />
                <div className="sh-embed-menu" role="menu">
                  <div className="sh-embed-menu-head">Planilhas</div>
                  {sheets.map((sh) => (
                    <button
                      key={sh.id}
                      role="menuitem"
                      className={"sh-embed-item" + (sh.id === activeId ? " on" : "")}
                      onClick={() => {
                        setActiveId(sh.id);
                        setEmbedMenu(false);
                      }}
                    >
                      <IconTable size={14} /> {sh.name}
                    </button>
                  ))}
                  <button
                    role="menuitem"
                    className="sh-embed-item"
                    onClick={() => {
                      addSheet();
                      setEmbedMenu(false);
                    }}
                  >
                    <IconPlus size={14} /> Nova planilha
                  </button>
                  <button
                    role="menuitem"
                    className="sh-embed-item"
                    onClick={() => {
                      setEmbedMenu(false);
                      setEmbedRename(true);
                    }}
                  >
                    <IconFileText size={14} /> Renomear planilha
                  </button>
                  <div className="sh-embed-sep" />
                  <button
                    role="menuitem"
                    className="sh-embed-item"
                    onClick={() => {
                      setEmbedMenu(false);
                      fileRef.current?.click();
                    }}
                  >
                    <IconUpload size={14} /> Abrir .xlsx
                  </button>
                  <button
                    role="menuitem"
                    className="sh-embed-item"
                    onClick={() => {
                      setEmbedMenu(false);
                      doExport();
                    }}
                  >
                    <IconDownload size={14} /> Salvar .xlsx
                  </button>
                  <button
                    role="menuitem"
                    className="sh-embed-item"
                    onClick={() => {
                      setEmbedMenu(false);
                      setEmbedCredits(true);
                    }}
                  >
                    Créditos e licenças
                  </button>
                </div>
              </>
            )}
            {embedCredits && (
              <div className="sh-embed-scrim" onClick={() => setEmbedCredits(false)}>
                <div
                  className="sh-embed-credits"
                  role="dialog"
                  aria-label="Créditos e licenças"
                  onClick={(e) => e.stopPropagation()}
                >
                  <b>Créditos e licenças</b>
                  <p>
                    Interface de planilha baseada no <b>CryptPad</b> (AGPL-3.0-or-later,
                    © XWiki SAS), sem vínculo com o projeto. Exportação .xlsx com{" "}
                    <b>ExcelJS</b> (MIT).
                  </p>
                  <button className="sh-embed-close" onClick={() => setEmbedCredits(false)}>
                    Fechar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        <header className="sh-top">
          <button className="icon-btn only-mobile" onClick={() => setSidebar(true)} aria-label="Menu">
            <IconMenu2 size={18} />
          </button>
          <div className="sh-title">
            {active.name}
            <span className="sh-title-sub">· Planilha</span>
          </div>
          <div className="sh-top-actions">
            <span className="sync">
              <IconCheck size={13} /> Salvo no aparelho
            </span>
            <button className="icon-btn" aria-label="Compartilhar">
              <IconShare3 size={17} />
            </button>
            <button className="btn-share">
              <IconUsers size={14} /> Compartilhar
            </button>
          </div>
        </header>

        <div className="sh-formula">
          <span className="sh-namebox">{refName(activePos.r, activePos.c)}</span>
          <span className="sh-fx">fx</span>
          <input
            ref={formulaRef}
            className="sh-formula-input"
            value={editing ? editing.draft : activeCell?.v ?? ""}
            placeholder="Valor ou fórmula, ex.: =SUM(B4:B8)"
            onChange={(e) => {
              setEditing({ r: activePos.r, c: activePos.c, draft: e.target.value, fromKey: false });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitEdit("down");
              } else if (e.key === "Escape") {
                setEditing(null);
                gridRef.current?.focus();
              }
            }}
          />
        </div>

        <div className="sh-toolbar">
          <div className="sh-tbgroup">
            <button className="tb" onClick={undo} disabled={!history.length} aria-label="Desfazer">
              <IconArrowBackUp size={16} />
            </button>
            <button className="tb" onClick={redo} disabled={!future.length} aria-label="Refazer">
              <IconArrowForwardUp size={16} />
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={() => applyStyle({ b: !activeCell?.s?.b })} aria-label="Negrito">
              <IconBold size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ i: !activeCell?.s?.i })} aria-label="Itálico">
              <IconItalic size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ u: !activeCell?.s?.u })} aria-label="Sublinhado">
              <IconUnderline size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ strike: !activeCell?.s?.strike })} aria-label="Riscado">
              <IconStrikethrough size={16} />
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={() => applyStyle({ color: "#ff4b1f" })} aria-label="Cor do texto">
              <IconBaseline size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ bg: "rgba(255,75,31,.18)" })} aria-label="Cor de fundo">
              <IconDroplet size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ color: undefined, bg: undefined })} aria-label="Limpar cor">
              <IconTrash size={15} />
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={() => applyStyle({ numFmt: "currency", dec: 2 })} aria-label="Moeda">
              <IconCurrencyReal size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ numFmt: "percent", dec: 1 })} aria-label="Porcentagem">
              <IconPercentage size={16} />
            </button>
            <button
              className="tb"
              onClick={() =>
                applyStyle({
                  numFmt: "number",
                  dec: Math.max(0, (activeCell?.s?.dec ?? 2) - 1),
                })
              }
              aria-label="Menos casas"
            >
              <span className="tb-txt">.0←</span>
            </button>
            <button
              className="tb"
              onClick={() =>
                applyStyle({
                  numFmt: "number",
                  dec: Math.min(6, (activeCell?.s?.dec ?? 0) + 1),
                })
              }
              aria-label="Mais casas"
            >
              <span className="tb-txt">.00→</span>
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={() => applyStyle({ align: "left" })} aria-label="Alinhar à esquerda">
              <IconAlignLeft size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ align: "center" })} aria-label="Centralizar">
              <IconAlignCenter size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ align: "right" })} aria-label="Alinhar à direita">
              <IconAlignRight size={16} />
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb tb-wide" onClick={toggleMerge} aria-label="Mesclar células" title="Mesclar células">
              <span className="tb-txt">Mesclar</span>
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={() => applyStyle({ border: "all" })} aria-label="Todas as bordas">
              <IconBorderAll size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ border: "outline" })} aria-label="Borda externa">
              <IconBorderOuter size={16} />
            </button>
            <button className="tb" onClick={() => applyStyle({ border: "none" })} aria-label="Sem borda">
              <IconBorderNone size={16} />
            </button>
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={() => fileRef.current?.click()} aria-label="Abrir .xlsx" title="Abrir .xlsx">
              <IconUpload size={16} />
            </button>
            <button className="tb" onClick={doExport} aria-label="Salvar .xlsx" title="Salvar .xlsx">
              <IconDownload size={16} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) doImport(f);
                e.target.value = "";
              }}
            />
          </div>
          <div className="sh-tbgroup">
            <button className="tb" onClick={clearSel} aria-label="Apagar conteúdo">
              <IconTrash size={16} />
            </button>
          </div>
        </div>

        <div className="sh-gridbox">
          <div className="sh-gridwrap" ref={wrapRef}>
            <div className="sh-grid" style={gridStyle} ref={gridRef} tabIndex={0} onKeyDown={onKeyDown}>
              {rowNodes}
            </div>
          </div>
          {moreRight && <div className="sh-edge" aria-hidden="true" />}
          {moreRight && (
            <button
              type="button"
              className="sh-more"
              aria-label={nextCol ? `Ver a coluna ${nextCol} e as seguintes` : "Ver as colunas à direita"}
              title={nextCol ? `Mais colunas à direita (${nextCol})` : "Mais colunas à direita"}
              onClick={() => {
                const el = wrapRef.current;
                if (el) el.scrollBy({ left: Math.round(el.clientWidth * 0.8), behavior: "smooth" });
              }}
            >
              {nextCol && <span className="sh-more-col">{nextCol}</span>}
              <IconChevronRight size={16} />
            </button>
          )}
        </div>

        {toast && (
          <div className="sh-toast">
            <IconFileSpreadsheet size={14} /> {toast}
          </div>
        )}
        <footer className="sh-tabs">
          {sheets.map((sh) => (
            <button
              key={sh.id}
              className={"sh-tab" + (sh.id === activeId ? " on" : "")}
              onClick={() => setActiveId(sh.id)}
              onDoubleClick={() => setRenaming(sh.id)}
            >
              {sh.name}
            </button>
          ))}
          <button className="sh-tab add" onClick={addSheet} aria-label="Nova folha">
            <IconPlus size={15} />
          </button>
          <span className="sh-tabs-info">
            {single ? refName(selRect.r1, selRect.c1) : `${refName(selRect.r1, selRect.c1)}:${refName(selRect.r2, selRect.c2)}`}
          </span>
        </footer>
      </main>
    </div>
  );
}
