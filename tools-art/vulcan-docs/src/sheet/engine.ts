// Planilha do Vulcão — modelo, avaliação de fórmulas e formatação.
// Sem dependências: roda no navegador, pronta para trocar o armazenamento
// por Supabase (ver src/lib/realtime.ts).

export const COLS = 26;
export const ROWS = 200;

export type Align = "left" | "center" | "right";
export type NumFmt = "general" | "number" | "currency" | "percent" | "text";

export type Style = {
  b?: boolean;
  i?: boolean;
  u?: boolean;
  strike?: boolean;
  align?: Align;
  color?: string;
  bg?: string;
  numFmt?: NumFmt;
  dec?: number;
  border?: "all" | "outline" | "none";
  sides?: { t?: boolean; r?: boolean; b?: boolean; l?: boolean };
};

export type Cell = { v?: string; s?: Style };
export type SheetData = {
  id: string;
  name: string;
  cells: Record<string, Cell>;
  cols: Record<string, number>;
  merges?: string[];
};

export type Val = number | string | boolean;

export const colName = (c: number): string => {
  let s = "";
  let n = c + 1;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

export const refName = (r: number, c: number): string => colName(c) + (r + 1);

export const parseRef = (
  ref: string,
): { r: number; c: number } | null => {
  const m = /^\$?([A-Z]{1,3})\$?(\d{1,5})$/.exec(ref.trim().toUpperCase());
  if (!m) return null;
  let c = 0;
  for (const ch of m[1]) c = c * 26 + (ch.charCodeAt(0) - 64);
  return { r: parseInt(m[2], 10) - 1, c: c - 1 };
};

const isFormula = (raw?: string) => !!raw && raw.trim().startsWith("=");

export const literalValue = (raw: string): Val => {
  const t = raw.trim();
  if (t === "") return "";
  if (/^-?\d+(\.\d+)?%$/.test(t)) return parseFloat(t) / 100;
  if (/^-?\d+([.,]\d+)?$/.test(t)) {
    const n = parseFloat(t.replace(",", "."));
    if (!Number.isNaN(n)) return n;
  }
  if (/^(true|verdadeiro)$/i.test(t)) return true;
  if (/^(false|falso)$/i.test(t)) return false;
  return raw;
};

export type Range = { range: Val[] };
export const isRange = (v: unknown): v is Range =>
  !!v && typeof v === "object" && Array.isArray((v as Range).range);

const num = (v: Val | Range): number => {
  if (isRange(v)) {
    const n = v.range.find((x) => typeof x === "number");
    return typeof n === "number" ? n : 0;
  }
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  const parsed = parseFloat(String(v).replace(",", "."));
  return Number.isNaN(parsed) ? 0 : parsed;
};

const flat = (args: (Val | Range)[]): Val[] =>
  args.flatMap((a) => (isRange(a) ? a.range : [a]));

const numbers = (args: (Val | Range)[]) =>
  flat(args).filter((v): v is number => typeof v === "number");

const FUNCS: Record<
  string,
  (args: (Val | Range)[]) => Val
> = {
  SUM: (a) => numbers(a).reduce((x, y) => x + y, 0),
  PRODUCT: (a) => numbers(a).reduce((x, y) => x * y, 1),
  AVERAGE: (a) => {
    const n = numbers(a);
    return n.length ? n.reduce((x, y) => x + y, 0) / n.length : "#DIV/0!";
  },
  MEDIAN: (a) => {
    const n = numbers(a).sort((x, y) => x - y);
    if (!n.length) return "#NUM!";
    const m = Math.floor(n.length / 2);
    return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2;
  },
  MIN: (a) => {
    const n = numbers(a);
    return n.length ? Math.min(...n) : 0;
  },
  MAX: (a) => {
    const n = numbers(a);
    return n.length ? Math.max(...n) : 0;
  },
  COUNT: (a) => numbers(a).length,
  COUNTA: (a) => flat(a).filter((v) => v !== "" && v !== null).length,
  ABS: (a) => Math.abs(num(a[0] ?? 0)),
  SQRT: (a) => Math.sqrt(num(a[0] ?? 0)),
  POWER: (a) => Math.pow(num(a[0] ?? 0), num(a[1] ?? 1)),
  ROUND: (a) => {
    const d = num(a[1] ?? 0);
    const f = Math.pow(10, d);
    return Math.round(num(a[0] ?? 0) * f) / f;
  },
  INT: (a) => Math.floor(num(a[0] ?? 0)),
  MOD: (a) => num(a[0] ?? 0) % num(a[1] ?? 1),
  IF: (a) => {
    const cond = a[0];
    const truthy = isRange(cond)
      ? !!cond.range[0]
      : typeof cond === "boolean"
        ? cond
        : typeof cond === "number"
          ? cond !== 0
          : String(cond) !== "";
    return truthy ? (a[1] ?? "") : (a[2] ?? "");
  },
  AND: (a) => flat(a).every((v) => (typeof v === "boolean" ? v : num(v) !== 0)),
  OR: (a) => flat(a).some((v) => (typeof v === "boolean" ? v : num(v) !== 0)),
  NOT: (a) => !num(a[0] ?? 0),
  CONCAT: (a) => flat(a).map((v) => String(v)).join(""),
  LEN: (a) => String(a[0] ?? "").length,
  UPPER: (a) => String(a[0] ?? "").toUpperCase(),
  LOWER: (a) => String(a[0] ?? "").toLowerCase(),
  TRIM: (a) => String(a[0] ?? "").trim(),
  TODAY: () => new Date().toISOString().slice(0, 10),
  YEAR: (a) => new Date(String(a[0] ?? "")).getFullYear() || "#VALUE!",
};

export class Engine {
  private cache = new Map<string, Val>();
  private busy = new Set<string>();

  constructor(private getRaw: (r: number, c: number) => Cell | undefined) {}

  invalidate() {
    this.cache.clear();
  }

  /** valor exibido/calculado de uma célula */
  value(r: number, c: number): Val {
    const key = refName(r, c);
    if (this.cache.has(key)) return this.cache.get(key)!;
    if (this.busy.has(key)) return "#CICLO!";
    const cell = this.getRaw(r, c);
    if (!cell || cell.v == null || cell.v === "") {
      this.cache.set(key, "");
      return "";
    }
    if (!isFormula(cell.v)) {
      const v = literalValue(cell.v);
      this.cache.set(key, v);
      return v;
    }
    this.busy.add(key);
    let out: Val;
    try {
      out = this.evalFormula(cell.v);
    } catch {
      out = "#ERRO!";
    }
    this.busy.delete(key);
    this.cache.set(key, out);
    return out;
  }

  private ref(r: number, c: number): Val {
    if (r < 0 || c < 0 || r >= ROWS || c >= COLS) return "#REF!";
    return this.value(r, c);
  }

  private evalFormula(src: string): Val {
    let i = 1; // pula "="
    const text = src;

    const skip = () => {
      while (i < text.length && /\s/.test(text[i])) i++;
    };

    const parseString = (): string => {
      const quote = text[i++];
      let out = "";
      while (i < text.length && text[i] !== quote) out += text[i++];
      i++;
      return out;
    };

    const parseIdent = (): string => {
      let out = "";
      while (i < text.length && /[A-Za-z0-9_$.]/.test(text[i])) out += text[i++];
      return out;
    };

    const parseRangeRef = (): Val | Range => {
      const start = parseRef(parseIdent());
      skip();
      if (text[i] === ":" && start) {
        i++;
        skip();
        const end = parseRef(parseIdent());
        if (!end) return "#REF!";
        const out: Val[] = [];
        for (let r = Math.min(start.r, end.r); r <= Math.max(start.r, end.r); r++)
          for (let c = Math.min(start.c, end.c); c <= Math.max(start.c, end.c); c++)
            out.push(this.ref(r, c));
        return { range: out };
      }
      return start ? this.ref(start.r, start.c) : "#REF!";
    };

    const parsePrimary = (): Val | Range => {
      skip();
      const ch = text[i];
      if (ch === "(") {
        i++;
        const v = parseExpr(0);
        skip();
        if (text[i] === ")") i++;
        return v;
      }
      if (ch === '"' || ch === "'") return parseString();
      if (ch === "-") {
        i++;
        return -num(parsePrimary());
      }
      if (ch === "+") {
        i++;
        return num(parsePrimary());
      }
      if (/[0-9.]/.test(ch)) {
        let n = "";
        while (i < text.length && /[0-9.]/.test(text[i])) n += text[i++];
        return parseFloat(n);
      }
      if (/[A-Za-z$]/.test(ch)) {
        const start = i;
        const word = parseIdent();
        skip();
        // função?
        if (text[i] === "(" && !parseRef(word)) {
          i++;
          const args: (Val | Range)[] = [];
          skip();
          if (text[i] !== ")") {
            for (;;) {
              args.push(parseExpr(0));
              skip();
              if (text[i] === ",") {
                i++;
                continue;
              }
              break;
            }
          }
          skip();
          if (text[i] === ")") i++;
          const fn = FUNCS[word.toUpperCase()];
          if (!fn) return "#NOME?";
          return fn(args);
        }
        if (/^(TRUE|VERDADEIRO)$/i.test(word)) return true;
        if (/^(FALSE|FALSO)$/i.test(word)) return false;
        i = start;
        return parseRangeRef();
      }
      i++;
      return "";
    };

    const prec = (op: string) =>
      ({ "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1, "&": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 5 })[op] ?? 0;

    const apply = (a: Val | Range, op: string, b: Val | Range): Val => {
      if (op === "&") return String(isRange(a) ? a.range[0] : a) + String(isRange(b) ? b.range[0] : b);
      const x = num(a);
      const y = num(b);
      switch (op) {
        case "+":
          return x + y;
        case "-":
          return x - y;
        case "*":
          return x * y;
        case "/":
          return y === 0 ? "#DIV/0!" : x / y;
        case "^":
          return Math.pow(x, y);
        case "=":
          return x === y;
        case "<>":
          return x !== y;
        case "<":
          return x < y;
        case ">":
          return x > y;
        case "<=":
          return x <= y;
        case ">=":
          return x >= y;
        default:
          return "#ERRO!";
      }
    };

    const parseExpr = (minPrec: number): Val | Range => {
      let left = parsePrimary();
      for (;;) {
        skip();
        if (text[i] === "%") {
          i++;
          left = num(left) / 100;
          continue;
        }
        let op = text[i];
        if (!op) break;
        if ((op === "<" || op === ">") && text[i + 1] === "=") op += text[++i];
        else if (op === "<" && text[i + 1] === ">") op = text[++i];
        const p = prec(op);
        if (!p || p < minPrec) break;
        i++;
        const right = parseExpr(p + (op === "^" ? 0 : 1));
        left = apply(left, op, right);
      }
      return left;
    };

    const out = parseExpr(0);
    return isRange(out) ? (out.range[0] ?? "") : out;
  }
}

export const formatValue = (v: Val, s?: Style): string => {
  if (v === "" || v == null) return "";
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "string") {
    if (/^#/.test(v)) return v;
    if (s?.numFmt && s.numFmt !== "text" && s.numFmt !== "general") {
      const n = parseFloat(v.replace(",", "."));
      if (!Number.isNaN(n)) return formatNumber(n, s);
    }
    return v;
  }
  return formatNumber(v, s);
};

export const formatNumber = (v: number, s?: Style): string => {
  const fmt = s?.numFmt ?? "general";
  if (fmt === "currency")
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: s?.dec ?? 2,
      maximumFractionDigits: s?.dec ?? 2,
    }).format(v);
  if (fmt === "percent")
    return (
      new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: s?.dec ?? 1,
        maximumFractionDigits: s?.dec ?? 1,
      }).format(v * 100) + "%"
    );
  if (fmt === "number" || fmt === "text")
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: s?.dec ?? (Number.isInteger(v) ? 0 : 2),
      maximumFractionDigits: s?.dec ?? (Number.isInteger(v) ? 0 : 2),
    }).format(v);
  if (Number.isInteger(v)) return String(v);
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 }).format(v);
};

export const uid = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
