import React from "react";
import {
  IconArrowLeft,
  IconMenu2,
  IconPlus,
  IconTrash,
  IconCopy,
  IconBold,
  IconItalic,
  IconAlignLeft,
  IconAlignCenter,
  IconAlignRight,
  IconLetterT,
  IconTypography,
  IconFileTypePdf,
  IconPresentation,
  IconPlayerPlay,
  IconPhoto,
  IconEye,
  IconEyeOff,
  IconLock,
  IconLockOpen,
  IconArrowUp,
  IconArrowDown,
  IconExternalLink,
  IconArrowBackUp,
  IconArrowForwardUp,
} from "@tabler/icons-react";
import WolfMark from "../WolfMark";
import "./slides.css";
import {
  PALETTE,
  SLIDE_H,
  SLIDE_W,
  blankSlide,
  newImage,
  newText,
  patternUrl,
  PATTERNS,
  uid,
  type El,
  type Slide,
} from "./model";
import { printSlides, toPptx } from "./export";
import Present, { type Trans } from "./Present";
import Share from "./Share";
import { comentar, lerDeck, resolverLink, type Papel } from "./api";

const COLORS = [PALETTE.paper, PALETTE.accent, PALETTE.peach, PALETTE.green, PALETTE.yellow, PALETTE.blue, PALETTE.mut];
const BGS = [PALETTE.ink, PALETTE.ink2, PALETTE.ink3, "#2a1510", "#0f1a14", "#101828"];

// Tudo fica no aparelho: a apresentação aberta e a lista de apresentações.
const STORE = "vulcao.slides.v1";

type Deck = { id: string; title: string; slides: Slide[]; updated: number; trans?: Trans };
type Store = { decks: Deck[]; activeId: string };

const novoDeck = (): Deck => ({
  id: uid(),
  title: "Apresentação sem título",
  slides: [blankSlide()],
  updated: Date.now(),
});

const lerStore = (): Store => {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORE) : null;
    if (raw) {
      const d = JSON.parse(raw) as Store;
      if (d && Array.isArray(d.decks) && d.decks.length && d.decks.every((x) => Array.isArray(x.slides))) {
        return d;
      }
    }
  } catch {
    /* estado corrompido: começa limpo */
  }
  const deck = novoDeck();
  return { decks: [deck], activeId: deck.id };
};

// guias de alinhamento desenhadas direto no DOM: aparecem durante o arraste
// sem depender de estado do React no meio do gesto
const guias = (gx?: number, gy?: number) => {
  const cv = document.querySelector(".slide-canvas") as HTMLElement | null;
  const antigos = document.querySelectorAll(".sl-guide");
  antigos.forEach((n) => n.remove());
  if (!cv) return;
  const r = cv.getBoundingClientRect();
  const k = r.width / SLIDE_W;
  const criar = (cls: string, css: string) => {
    const i = document.createElement("i");
    i.className = `sl-guide ${cls}`;
    i.style.cssText = `position:fixed;z-index:9000;background:#9BE564;pointer-events:none;box-shadow:0 0 0 0.5px rgba(0,0,0,.35);${css}`;
    document.body.appendChild(i);
  };
  if (gx !== undefined) criar("v", `left:${r.left + gx * k}px;top:${r.top}px;width:1px;height:${r.height}px`);
  if (gy !== undefined) criar("h", `top:${r.top + gy * k}px;left:${r.left}px;height:1px;width:${r.width}px`);
};

const limitar = (e: El): El => ({
  ...e,
  x: Math.max(0, Math.min(SLIDE_W - e.w, Math.round(e.x))),
  y: Math.max(0, Math.min(SLIDE_H - e.h, Math.round(e.y))),
  w: Math.max(40, Math.min(SLIDE_W, Math.round(e.w))),
  h: Math.max(28, Math.min(SLIDE_H, Math.round(e.h))),
});

export default function Slides({
  embed = false,
  onOpenDocs,
}: {
  embed?: boolean;
  onOpenDocs?: () => void;
}) {
  const [store, setStore] = React.useState<Store>(lerStore);
  const [current, setCurrent] = React.useState(0);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [scale, setScale] = React.useState(0.6);
  // zoom por pinca (dois dedos) por cima do encaixe automatico, com arrasto do palco
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [railOpen, setRailOpen] = React.useState(false);
  const [renaming, setRenaming] = React.useState<string | null>(null);
  const [apresentando, setApresentando] = React.useState(false);
  const [compartilhar, setCompartilhar] = React.useState(false);
  // o backend de links só sobe com o token Mycelium; até lá o painel fica
  // atrás de flag (?sharebeta=1 ou localStorage) para ninguém achar um botão
  // que responde 503
  const betaCompartilhar = React.useMemo(() => {
    try {
      if (new URLSearchParams(location.search).get("sharebeta") === "1") return true;
      return localStorage.getItem("vulcao.slides.sharebeta") === "1";
    } catch {
      return false;
    }
  }, []);
  const [acesso, setAcesso] = React.useState<{ role: Papel; jwt: string; deckId: string } | null>(null);
  const [erroAcesso, setErroAcesso] = React.useState<string | null>(null);
  const [linkToken, setLinkToken] = React.useState<string | null>(null);
  const [acessoEncerrado, setAcessoEncerrado] = React.useState(false);
  const [comentario, setComentario] = React.useState("");
  const [history, setHistory] = React.useState<Slide[][]>([]);
  const [future, setFuture] = React.useState<Slide[][]>([]);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const imageRef = React.useRef<HTMLInputElement>(null);
  const saveT = React.useRef(0);
  const drag = React.useRef<{ id: string; mode: "move" | "resize"; sx: number; sy: number; ox: number; oy: number; ow: number; oh: number; sel: boolean; toque: boolean } | null>(null);

  const deck = store.decks.find((d) => d.id === store.activeId) ?? store.decks[0];
  const slides = deck.slides;
  const slide = slides[Math.min(current, slides.length - 1)] ?? slides[0];
  const slidesRef = React.useRef(slides);
  slidesRef.current = slides;

  // gravação automática (debounce curto: arrastar não escreve a cada pixel)
  React.useEffect(() => {
    window.clearTimeout(saveT.current);
    saveT.current = window.setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify(store));
      } catch {
        /* sem espaço: segue em memória */
      }
    }, 260);
    return () => window.clearTimeout(saveT.current);
  }, [store]);

  const aviso = (texto: string) => {
    setMsg(texto);
    window.setTimeout(() => setMsg(null), 2400);
  };

  const escrever = React.useCallback(
    (next: Slide[]) => {
      setStore((st) => ({
        ...st,
        decks: st.decks.map((d) => (d.id === st.activeId ? { ...d, slides: next, updated: Date.now() } : d)),
      }));
    },
    [],
  );

  const pushHistory = React.useCallback(() => {
    setHistory((h) => [...h.slice(-49), slidesRef.current]);
    setFuture([]);
  }, []);

  const aplicar = React.useCallback(
    (fn: (atual: Slide[]) => Slide[]) => {
      pushHistory();
      escrever(fn(slidesRef.current));
    },
    [escrever, pushHistory],
  );

  const desfazer = React.useCallback(() => {
    setHistory((h) => {
      if (!h.length) return h;
      const prev = h[h.length - 1];
      setFuture((f) => [slidesRef.current, ...f].slice(0, 50));
      escrever(prev);
      return h.slice(0, -1);
    });
  }, [escrever]);

  const refazer = React.useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      setHistory((h) => [...h.slice(-49), slidesRef.current]);
      escrever(f[0]);
      return f.slice(1);
    });
  }, [escrever]);

  const setSlides = (fn: (atual: Slide[]) => Slide[]) => aplicar(fn);
  const setSlide = (over: Partial<Slide>) =>
    aplicar((all) => all.map((s, i) => (i === current ? { ...s, ...over } : s)));

  // altura de uma caixa de texto a partir do próprio texto (a caixa cresce em
  // vez de vazar por cima dos vizinhos e roubar cliques)
  const alturaTexto = (e: El) => {
    if (e.kind === "image") return e.h;
    const porLinha = Math.max(1, Math.floor(e.w / (e.size * 0.52)));
    const linhas = String(e.text || "")
      .split("\n")
      .reduce((n, l) => n + Math.max(1, Math.ceil(l.length / porLinha)), 0);
    return Math.max(40, Math.round(linhas * e.size * 1.2 + (e.fill ? 36 : 10)));
  };

  const patch = (id: string, over: Partial<El>) =>
    escrever(
      slidesRef.current.map((s, i) =>
        i !== current
          ? s
          : {
              ...s,
              els: s.els.map((e) => {
                if (e.id !== id) return e;
                const next = limitar({ ...e, ...over });
                if (next.kind === "text" && ("text" in over || "size" in over || "w" in over)) {
                  next.h = Math.max(28, alturaTexto(next));
                }
                return limitar(next);
              }),
            },
      ),
    );

  const setTransicao = (t: Trans) =>
    setStore((st) => ({
      ...st,
      decks: st.decks.map((d) => (d.id === st.activeId ? { ...d, trans: t, updated: Date.now() } : d)),
    }));

  const moverCamada = (id: string, dir: number) =>
    aplicar((all) =>
      all.map((s2, i) => {
        if (i !== current) return s2;
        const els = [...s2.els];
        const k = els.findIndex((x) => x.id === id);
        const j = k + dir;
        if (k < 0 || j < 0 || j >= els.length) return s2;
        [els[k], els[j]] = [els[j], els[k]];
        return { ...s2, els };
      })
    );

  const patchFiltro = (m: Partial<NonNullable<El["filters"]>>) => {
    if (!sel) return;
    const base = sel.filters ?? { brightness: 1, contrast: 1, saturate: 1, grayscale: false };
    patchCom(sel.id, { filters: { ...base, ...m } });
  };

  const patchCom = (id: string, over: Partial<El>) => {
    pushHistory();
    patch(id, over);
  };

  // hook de verificação do PDF: com ?pdfdebug=1 o MESMO documento que vai para
  // o frame de impressão é escrito num iframe visível, e __vulcaoPdfHtml()
  // devolve o HTML exato para medir sem depender da janela de impressão
  React.useEffect(() => {
    if (!/[?&]pdfdebug=1/.test(location.search)) return;
    let vivo = true;
    (async () => {
      const { toSlidesHtml, fontesEmbutidas } = await import("./export");
      const css = await fontesEmbutidas();
      const html = toSlidesHtml(slides, deck.title, css);
      (window as unknown as { __vulcaoPdfHtml?: () => string }).__vulcaoPdfHtml = () => html;
      if (!vivo) return;
      let f = document.getElementById("vulcao-pdfdebug-frame") as HTMLIFrameElement | null;
      if (!f) {
        f = document.createElement("iframe");
        f.id = "vulcao-pdfdebug-frame";
        f.title = "Documento do PDF";
        f.style.cssText =
          "position:fixed;left:0;bottom:0;width:640px;height:360px;border:1px solid #f2603c;z-index:9999;background:#0a0a0a";
        document.body.appendChild(f);
      }
      const d = f.contentDocument;
      if (d) {
        d.open();
        d.write(html);
        d.close();
      }
    })();
    return () => {
      vivo = false;
    };
  }, [slides, deck.title]);

  // link público: ?share=<token> resolve o papel e carrega o deck do servidor
  React.useEffect(() => {
    let token: string | null = null;
    try {
      token = new URLSearchParams(location.search).get("share");
    } catch {
      token = null;
    }
    if (!token) return;
    let vivo = true;
    (async () => {
      try {
        const { jwt, deckId, role } = await resolverLink(token as string);
        const r = await lerDeck(deckId, jwt);
        const dados = r?.data;
        if (!vivo) return;
        if (dados?.decks?.length) {
          setStore(dados as Store);
          setCurrent(0);
        }
        setAcesso({ role, jwt, deckId });
        setLinkToken(token as string);
      } catch (e) {
        if (!vivo) return;
        // link revogado ou expirado: mostra a tela de link encerrado, não um erro técnico
        const status = (e as { status?: number }).status;
        if (status === 401 || status === 403) setAcessoEncerrado(true);
        else setErroAcesso("Não foi possível abrir este link agora. Tente de novo em instantes.");
      }
    })();
    return () => {
      vivo = false;
    };
  }, []);

  // link vivo: revalida o token de tempos em tempos e ao voltar o foco. Se o
  // link foi revogado (ou o JWT expirou sem renovar), a tela fecha na hora em
  // vez de continuar mostrando o deck em cache.
  React.useEffect(() => {
    if (!linkToken) return;
    let vivo = true;
    let intervalo = 60;
    try {
      const s2 = Number(localStorage.getItem("vulcao.slides.revalidar"));
      if (s2 >= 5) intervalo = s2;
    } catch {
      /* ignora */
    }
    const conferir = async () => {
      try {
        const { jwt, deckId, role } = await resolverLink(linkToken);
        if (!vivo) return;
        setAcesso({ role, jwt, deckId });
      } catch (e) {
        const status = (e as { status?: number }).status;
        if (!vivo) return;
        if (status === 401 || status === 403) setAcessoEncerrado(true);
      }
    };
    const t = setInterval(conferir, intervalo * 1000);
    const aoFocar = () => conferir();
    window.addEventListener("focus", aoFocar);
    return () => {
      vivo = false;
      clearInterval(t);
      window.removeEventListener("focus", aoFocar);
    };
  }, [linkToken]);

  // escala do palco: 1280x720 cabe na largura disponível
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth - 48;
      const h = el.clientHeight - 48;
      setScale(Math.max(0.12, Math.min(w / SLIDE_W, h / SLIDE_H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // pinca de dois dedos no palco: zoom de 1x a 4x e arrasto para alcançar o resto.
  // Fica no palco, não no slide: nenhuma coordenada do deck é tocada por aqui.
  const zoomRef = React.useRef(zoom);
  zoomRef.current = zoom;
  const panRef = React.useRef(pan);
  panRef.current = pan;
  const pinçando = React.useRef(false);
  const pincou = React.useRef(false);
  const ZOOM_MAX = 4;

  const limitarPan = React.useCallback(
    (x: number, y: number, z: number) => {
      const el = stageRef.current;
      if (!el) return { x: 0, y: 0 };
      const sobraX = Math.max(0, (SLIDE_W * scale * z - el.clientWidth) / 2 + 24);
      const sobraY = Math.max(0, (SLIDE_H * scale * z - el.clientHeight) / 2 + 24);
      return { x: Math.max(-sobraX, Math.min(sobraX, x)), y: Math.max(-sobraY, Math.min(sobraY, y)) };
    },
    [scale],
  );

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let gesto:
      | { d0: number; z0: number; x0: number; y0: number; mx: number; my: number; cx: number; cy: number }
      | null = null;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const meio = (t: TouchList) => ({
      x: (t[0].clientX + t[1].clientX) / 2,
      y: (t[0].clientY + t[1].clientY) / 2,
    });
    const comecar = (ev: TouchEvent) => {
      if (gesto || ev.touches.length !== 2) return;
      drag.current = null;
      pinçando.current = true;
      pincou.current = true;
      const m = meio(ev.touches);
      const r = el.getBoundingClientRect();
      gesto = {
        d0: Math.max(1, dist(ev.touches)),
        z0: zoomRef.current,
        x0: panRef.current.x,
        y0: panRef.current.y,
        mx: m.x,
        my: m.y,
        // centro do palco na tela: é a âncora do zoom
        cx: r.x + r.width / 2,
        cy: r.y + r.height / 2,
      };
    };
    const inicio = (ev: TouchEvent) => {
      if (ev.touches.length === 1) pincou.current = false;
      comecar(ev);
    };
    const mover = (ev: TouchEvent) => {
      if (ev.touches.length < 2) return;
      // o segundo dedo pode chegar num touchstart próprio; se o gesto ainda
      // não começou, começa aqui — senão o navegador assume o zoom da página
      comecar(ev);
      if (!gesto) return;
      ev.preventDefault();
      const z = Math.min(ZOOM_MAX, Math.max(1, gesto.z0 * (dist(ev.touches) / gesto.d0)));
      const m = meio(ev.touches);
      // amplia em torno do ponto entre os dedos: o conteúdo sob os dedos não foge
      const k = z / gesto.z0;
      const px = m.x - gesto.cx - (gesto.mx - gesto.cx - gesto.x0) * k;
      const py = m.y - gesto.cy - (gesto.my - gesto.cy - gesto.y0) * k;
      setZoom(z);
      setPan(limitarPan(px, py, z));
    };
    const fim = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) return;
      gesto = null;
      pinçando.current = false;
      // voltou perto de 1x: encaixa de novo, sem sobra de deslocamento
      if (zoomRef.current <= 1.02) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    el.addEventListener("touchstart", inicio, { passive: true });
    el.addEventListener("touchmove", mover, { passive: false });
    el.addEventListener("touchend", fim);
    el.addEventListener("touchcancel", fim);
    return () => {
      el.removeEventListener("touchstart", inicio);
      el.removeEventListener("touchmove", mover);
      el.removeEventListener("touchend", fim);
      el.removeEventListener("touchcancel", fim);
    };
  }, [limitarPan]);

  const sel = slide.els.find((e) => e.id === selected) ?? null;

  // posição de um elemento novo: em cascata, sempre dentro do slide
  const posicaoNova = (w: number, h: number) => {
    const n = slide.els.length;
    const passo = 36;
    return {
      x: Math.max(24, Math.min(SLIDE_W - w - 24, 96 + (n % 7) * passo)),
      y: Math.max(24, Math.min(SLIDE_H - h - 24, 104 + (n % 7) * passo)),
    };
  };

  const addEl = (over: Partial<El>) => {
    const base = newText({ ...over });
    const pos = posicaoNova(base.w, base.h);
    const el = limitar({ ...base, ...pos, ...over, h: alturaTexto({ ...base, ...over }) });
    aplicar((all) => all.map((s, i) => (i === current ? { ...s, els: [...s.els, el] } : s)));
    setSelected(el.id);
  };

  const addImagem = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || "");
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const maxW = SLIDE_W * 0.6;
        const maxH = SLIDE_H * 0.6;
        const k = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.round(img.width * k);
        const h = Math.round(img.height * k);
        const pos = posicaoNova(w, h);
        const el = limitar(newImage(src, { w, h, ...pos }));
        aplicar((all) => all.map((s, i) => (i === current ? { ...s, els: [...s.els, el] } : s)));
        setSelected(el.id);
        aviso("Imagem adicionada");
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const novaApresentacao = () => {
    const d = novoDeck();
    setStore((st) => ({ decks: [d, ...st.decks], activeId: d.id }));
    setCurrent(0);
    setSelected(null);
    setHistory([]);
    setFuture([]);
  };

  const trocarDeck = (id: string) => {
    setStore((st) => ({ ...st, activeId: id }));
    setCurrent(0);
    setSelected(null);
    setHistory([]);
    setFuture([]);
  };

  const apagarDeck = (id: string) => {
    setStore((st) => {
      const rest = st.decks.filter((d) => d.id !== id);
      if (!rest.length) {
        const d = novoDeck();
        return { decks: [d], activeId: d.id };
      }
      return { decks: rest, activeId: st.activeId === id ? rest[0].id : st.activeId };
    });
    setCurrent(0);
    setSelected(null);
  };

  const renomearDeck = (id: string, titulo: string) =>
    setStore((st) => ({
      ...st,
      decks: st.decks.map((d) => (d.id === id ? { ...d, title: titulo.trim() || d.title } : d)),
    }));

  const irPara = (i: number) => {
    setCurrent(Math.max(0, Math.min(slides.length - 1, i)));
    setSelected(null);
  };

  const novoSlide = () => {
    const novo = blankSlide();
    aplicar((all) => [...all, novo]);
    setCurrent(slides.length);
    setSelected(null);
  };

  // arrastar / redimensionar. Sem captura de ponteiro: assim o duplo clique
  // continua chegando no elemento (com captura, o segundo clique ia para a alça).
  const scaleRef = React.useRef(scale * zoom);
  scaleRef.current = scale * zoom;

  // ímã: encosta no centro e nas bordas do slide e nas bordas dos vizinhos
  const ímã = (el: El, x: number, y: number) => {
    const T = 9;
    const visiveis = slide.els.filter((o) => o.id !== el.id && !o.hidden);
    const alvosX = [0, SLIDE_W / 2, SLIDE_W, ...visiveis.flatMap((o) => [o.x, o.x + o.w / 2, o.x + o.w])];
    const alvosY = [0, SLIDE_H / 2, SLIDE_H, ...visiveis.flatMap((o) => [o.y, o.y + o.h / 2, o.y + o.h])];
    let bx = x;
    let by = y;
    let gx: number | undefined;
    let gy: number | undefined;
    for (const m of [x, x + el.w / 2, x + el.w]) {
      for (const a of alvosX) {
        if (Math.abs(m - a) < T) {
          bx = x + (a - m);
          gx = a;
        }
      }
    }
    for (const m of [y, y + el.h / 2, y + el.h]) {
      for (const a of alvosY) {
        if (Math.abs(m - a) < T) {
          by = y + (a - m);
          gy = a;
        }
      }
    }
    return { x: bx, y: by, gx, gy };
  };

  const somenteLeitura = !!acesso && acesso.role !== "editor";

  // Ponte com a Pintura (mesma origem, localStorage): manda a imagem do slide
  // para o editor de imagem e recebe de volta a versão editada na mesma camada.
  const PONTE_IDA = "vulcao.pintura.entrada";
  const PONTE_VOLTA = "vulcao.pintura.volta";

  const editarNaPintura = () => {
    if (!sel || sel.kind !== "image" || !sel.src) return;
    try {
      localStorage.setItem(
        PONTE_IDA,
        JSON.stringify({ src: sel.src, slideId: slide.id, layerId: sel.id, deckId: deck.id, ts: Date.now() }),
      );
    } catch {
      setMsg("Não deu para preparar a imagem (armazenamento cheio).");
      return;
    }
    // janela nomeada: reusa a mesma aba da Pintura em vez de abrir outra
    window.open("/ferramentas/editor/#pintura", "vulcao-pintura");
    setMsg("Imagem enviada para a Pintura. Ao terminar, use \"Enviar para o Slides\" lá.");
  };

  // volta da Pintura: aplica na camada que mandou, se ainda existir.
  // Ao vivo: storage (outra aba), foco/visibilidade da aba e postMessage do editor.
  const aplicarVoltaPintura = React.useCallback(() => {
    let bruto: string | null = null;
    try {
      bruto = localStorage.getItem(PONTE_VOLTA);
    } catch {
      bruto = null;
    }
    if (!bruto) return;
    try {
      const v = JSON.parse(bruto);
      const alvo = slides.some((s2) => s2.id === v.slideId && s2.els.some((e) => e.id === v.layerId));
      localStorage.removeItem(PONTE_VOLTA);
      if (!alvo) {
        setMsg("A imagem voltou, mas a camada que a enviou não existe mais neste deck.");
        return;
      }
      aplicar((all) =>
        all.map((s2) =>
          s2.id === v.slideId
            ? { ...s2, els: s2.els.map((e) => (e.id === v.layerId ? { ...e, src: v.src } : e)) }
            : s2,
        ),
      );
      setCurrent(slides.findIndex((s2) => s2.id === v.slideId));
      setSelected(v.layerId);
      setMsg("Imagem atualizada pela Pintura.");
    } catch {
      /* payload inválido: ignora */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides]);

  React.useEffect(() => {
    aplicarVoltaPintura();
    const aoMudarStorage = (ev: StorageEvent) => {
      if (ev.key === null || ev.key === PONTE_VOLTA) aplicarVoltaPintura();
    };
    const aoFocar = () => aplicarVoltaPintura();
    const aoMensagem = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const d = ev.data as { tipo?: string } | null;
      if (d && d.tipo === "vulcao-pintura-volta") aplicarVoltaPintura();
    };
    window.addEventListener("storage", aoMudarStorage);
    window.addEventListener("focus", aoFocar);
    document.addEventListener("visibilitychange", aoFocar);
    window.addEventListener("message", aoMensagem);
    return () => {
      window.removeEventListener("storage", aoMudarStorage);
      window.removeEventListener("focus", aoFocar);
      document.removeEventListener("visibilitychange", aoFocar);
      window.removeEventListener("message", aoMensagem);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aplicarVoltaPintura]);

  const startDrag = (e: React.PointerEvent, el: El, mode: "move" | "resize") => {
    // segundo dedo (pinca) não arrasta nem redimensiona
    if (e.nativeEvent && e.nativeEvent.isPrimary === false) return;
    if (somenteLeitura) {
      setSelected(el.id);
      return;
    }
    if (el.locked && mode === "move") {
      setSelected(el.id);
      return;
    }
    e.stopPropagation();
    // no toque a seleção e o histórico esperam: só um arrasto de verdade
    // seleciona. Assim a pinca não abre a barra de ferramentas nem suja o undo.
    const toque = e.pointerType === "touch";
    if (!toque) setSelected(el.id);
    if (mode === "move" && editing === el.id) return;
    if (!toque) pushHistory();
    drag.current = { id: el.id, mode, sx: e.clientX, sy: e.clientY, ox: el.x, oy: el.y, ow: el.w, oh: el.h, sel: !toque, toque };
  };

  React.useEffect(() => {
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const k = scaleRef.current || 1;
      const dx = (ev.clientX - d.sx) / k;
      const dy = (ev.clientY - d.sy) / k;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      if (!d.sel) {
        setSelected(d.id);
        pushHistory();
        d.sel = true;
      }
      if (d.mode === "move") {
        const alvo = ímã({ ...(slide.els.find((e) => e.id === d.id) as El), x: d.ox + dx, y: d.oy + dy }, d.ox + dx, d.oy + dy);
        patch(d.id, { x: alvo.x, y: alvo.y });
        guias(alvo.gx, alvo.gy);
      }
      else patch(d.id, { w: Math.max(80, d.ow + dx), h: Math.max(40, d.oh + dy) });
    };
    const up = () => {
      drag.current = null;
      guias();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [current]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) refazer();
        else desfazer();
        return;
      }
      if (editing) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selected) {
        aplicar((all) => all.map((s, i) => (i === current ? { ...s, els: s.els.filter((x) => x.id !== selected) } : s)));
        setSelected(null);
      }
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, editing, current, desfazer, refazer, aplicar]);

  const exportPptx = async () => {
    setBusy(true);
    try {
      const blob = await toPptx(slides, deck.title);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${deck.title.replace(/[^\p{L}\p{N} _-]+/gu, "").trim() || "apresentacao"}.pptx`;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      window.setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 20000);
      aviso("PowerPoint gerado");
    } catch (err) {
      aviso("Não foi possível gerar o PowerPoint");
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  const duplicarSlide = () => {
    const copy: Slide = { id: uid(), bg: slide.bg, els: slide.els.map((e) => ({ ...e, id: uid() })) };
    aplicar((all) => [...all.slice(0, current + 1), copy, ...all.slice(current + 1)]);
    setCurrent(current + 1);
    setSelected(null);
  };

  const excluirSlide = () => {
    if (slides.length === 1) return;
    aplicar((all) => all.filter((_, i) => i !== current));
    setCurrent(Math.max(0, current - 1));
    setSelected(null);
  };

  const trazerParaFrente = (frente: boolean) => {
    if (!sel) return;
    aplicar((all) =>
      all.map((s, i) =>
        i !== current
          ? s
          : { ...s, els: frente ? [...s.els.filter((e) => e.id !== sel.id), sel] : [sel, ...s.els.filter((e) => e.id !== sel.id)] },
      ),
    );
  };

  return (
    acessoEncerrado ? (
      <div className="acesso-encerrado">
        <span className="ae-selo">Link encerrado</span>
        <h2>Este link não abre mais</h2>
        <p>Quem compartilhou revogou o acesso ou o link expirou. Peça um link novo para continuar vendo esta apresentação.</p>
      </div>
    ) : (
    <div className={"shell slides-shell" + (somenteLeitura ? " so-leitura" : "")}>
      {embed && railOpen && <div className="scrim" onClick={() => setRailOpen(false)} />}
      {!somenteLeitura && (
      <aside className={"sidebar slides-rail" + (railOpen ? " open" : "")}>
        <div className="ws">
          <WolfMark size={22} />
          <span className="ws-name">Vulcão Slides</span>
          <span className="ws-pill">beta</span>
        </div>
        <div className="quick">
          <div className="quick-row tool-link" onClick={onOpenDocs} role="button" tabIndex={0}>
            <IconArrowLeft size={16} /> Documentos
          </div>
        </div>

        <div className="rail-head">
          <span>Apresentações</span>
          <button className="rail-add" title="Nova apresentação" onClick={novaApresentacao}>
            <IconPlus size={14} />
          </button>
        </div>
        <div className="decks">
          {store.decks.map((d) => (
            <div
              key={d.id}
              className={"deck-row" + (d.id === deck.id ? " on" : "")}
              onClick={() => trocarDeck(d.id)}
              onDoubleClick={() => setRenaming(d.id)}
              role="button"
              tabIndex={0}
            >
              <IconPresentation size={14} />
              {renaming === d.id ? (
                <input
                  className="deck-rename"
                  autoFocus
                  defaultValue={d.title}
                  onBlur={(e) => {
                    renomearDeck(d.id, e.target.value);
                    setRenaming(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    if (e.key === "Escape") setRenaming(null);
                  }}
                />
              ) : (
                <span className="deck-name">{d.title}</span>
              )}
              {store.decks.length > 1 && (
                <button
                  className="deck-del"
                  title="Apagar apresentação"
                  onClick={(e) => {
                    e.stopPropagation();
                    apagarDeck(d.id);
                  }}
                >
                  <IconTrash size={12} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="rail-head">
          <span>Slides</span>
          <button className="rail-add" title="Novo slide" onClick={novoSlide}>
            <IconPlus size={14} />
          </button>
        </div>
        <div className="thumbs">
          {slides.map((s, i) => (
            <button
              key={s.id}
              className={"thumb" + (i === current ? " on" : "")}
              onClick={() => irPara(i)}
            >
              <span className="thumb-n">{i + 1}</span>
              <span className="thumb-canvas" style={{ background: s.bg }}>
                {s.els.slice(0, 6).map((e) => (
                  <i
                    key={e.id}
                    style={{
                      left: `${(e.x / SLIDE_W) * 100}%`,
                      top: `${(e.y / SLIDE_H) * 100}%`,
                      width: `${(e.w / SLIDE_W) * 100}%`,
                      height: `${Math.max(3, (e.h / SLIDE_H) * 100)}%`,
                      background: e.kind === "image" ? PALETTE.blue : e.color,
                      opacity: 0.75,
                    }}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>

        <div className="rail-head layers-head">
          <span>Camadas</span>
          <em>{slide.els.length}</em>
        </div>
        <div className="layers">
          {[...slide.els].reverse().map((e) => (
            <div key={e.id} className={"layer" + (e.id === selected ? " on" : "")}>
              <button
                className="layer-name"
                onClick={() => setSelected(e.id)}
                title={e.kind === "image" ? "Imagem" : e.text || "Texto"}
              >
                {e.kind === "image" ? "Imagem" : (e.text || "Texto").slice(0, 18)}
              </button>
              <button
                className={"layer-ico" + (e.hidden ? " off" : "")}
                title={e.hidden ? "Mostrar" : "Ocultar"}
                onClick={() =>
                  aplicar((all) => all.map((s2, i) => (i === current ? { ...s2, els: s2.els.map((x) => (x.id === e.id ? { ...x, hidden: !x.hidden } : x)) } : s2)))
                }
              >
                {e.hidden ? <IconEyeOff size={13} /> : <IconEye size={13} />}
              </button>
              <button
                className={"layer-ico" + (e.locked ? " on" : "")}
                title={e.locked ? "Destravar" : "Travar"}
                onClick={() =>
                  aplicar((all) => all.map((s2, i) => (i === current ? { ...s2, els: s2.els.map((x) => (x.id === e.id ? { ...x, locked: !x.locked } : x)) } : s2)))
                }
              >
                {e.locked ? <IconLock size={13} /> : <IconLockOpen size={13} />}
              </button>
              <button
                className="layer-ico"
                title="Subir"
                onClick={() => moverCamada(e.id, 1)}
              >
                <IconArrowUp size={13} />
              </button>
              <button
                className="layer-ico"
                title="Descer"
                onClick={() => moverCamada(e.id, -1)}
              >
                <IconArrowDown size={13} />
              </button>
            </div>
          ))}
          {!slide.els.length && <p className="layers-empty">Sem camadas neste slide.</p>}
        </div>
        <div className="rail-foot">
          <span className="save-dot" /> Salvo neste aparelho
        </div>
      </aside>
      )}

      <main className="slides-main">
        {erroAcesso && (
          <div className="sh-banner erro">
            Este link não abre: {erroAcesso}
          </div>
        )}
        {acesso && (
          <div className="sh-banner">
            Você está vendo como <b>{acesso.role === "commenter" ? "comentarista" : acesso.role === "watcher" ? "assistente" : acesso.role === "editor" ? "editor" : "leitor"}</b>
            {somenteLeitura ? " — só leitura" : " — pode editar este deck"}
          </div>
        )}
        <header className="slides-top">
          {embed && !somenteLeitura && (
            <button
              className="embed-rail-toggle"
              onClick={() => setRailOpen((v) => !v)}
              aria-expanded={railOpen}
              aria-label="Apresentações e slides"
            >
              <IconMenu2 size={15} />
              <span>Slides</span>
            </button>
          )}
          {embed && <span className="embed-deck">{deck.title}</span>}
          <div className="crumbs">
            <span>Observatório</span>
            <i>/</i>
            <span>Biblioteca</span>
            <i>/</i>
            <b>{deck.title}</b>
          </div>
          <div className="top-actions">
            <span className="seg nav">
              <button onClick={() => irPara(current - 1)} title="Slide anterior" aria-label="Slide anterior">
                ‹
              </button>
              <button onClick={() => irPara(current + 1)} title="Próximo slide" aria-label="Próximo slide">
                ›
              </button>
            </span>
            {!acesso && betaCompartilhar && (
              <button className="ghost-btn" onClick={() => setCompartilhar(true)}>
                Compartilhar
              </button>
            )}
            <button className="ghost-btn presentar" onClick={() => setApresentando(true)}>
              <IconPlayerPlay size={14} /> Apresentar
            </button>
            {!somenteLeitura && (
            <span className="top-sel">
            <select
              className="sl-select trans"
              title="Animação do fundo deste slide"
              value={slide.bgAnim ?? "none"}
              onChange={(ev) => setSlide({ bgAnim: ev.target.value as Slide["bgAnim"] })}
            >
              <option value="none">fundo: parado</option>
              <option value="parallax">fundo: paralaxe</option>
              <option value="kenburns">fundo: ken burns</option>
              <option value="pulse">fundo: pulsar</option>
            </select>
            <select
              className="sl-select trans"
              title="Transição entre slides"
              value={deck.trans ?? "fade"}
              onChange={(ev) => setTransicao(ev.target.value as Trans)}
            >
              <option value="fade">transição: fade</option>
              <option value="slide">transição: deslizar</option>
              <option value="none">transição: nenhuma</option>
            </select>
            </span>
            )}
            <button
              className="ghost-btn"
              onClick={async () => {
                setBusy(true);
                try {
                  await printSlides(slides, deck.title);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <IconFileTypePdf size={14} /> PDF
            </button>
            <button className="ghost-btn" onClick={exportPptx} disabled={busy}>
              <IconPresentation size={14} /> PowerPoint
            </button>
            {!somenteLeitura && (
              <button className="primary-btn" onClick={novoSlide}>
                <IconPlus size={14} /> Slide
              </button>
            )}
          </div>
        </header>

        <div className="slides-tools" style={somenteLeitura ? { display: "none" } : undefined}>
          <button className="line-bg" title="Desfazer (Ctrl+Z)" onClick={desfazer} disabled={!history.length}>
            <IconArrowBackUp size={13} />
          </button>
          <button className="line-bg" title="Refazer (Ctrl+Shift+Z)" onClick={refazer} disabled={!future.length}>
            <IconArrowForwardUp size={13} />
          </button>
          <span className="doc-tools-label">Inserir</span>
          <button className="line-bg" onClick={() => addEl({ text: "Título", size: 72, serif: true })}>
            <IconTypography size={13} /> título
          </button>
          <button
            className="line-bg"
            onClick={() => addEl({ text: "Texto de apoio", size: 32, serif: false, color: PALETTE.peach })}
          >
            <IconLetterT size={13} /> texto
          </button>
          <button className="line-bg" title="Imagem do aparelho" onClick={() => imageRef.current?.click()}>
            <IconPhoto size={13} /> imagem
          </button>
          <input
            ref={imageRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) addImagem(f);
              e.target.value = "";
            }}
          />
          {sel && (
            <>
              <span className="doc-tools-label">Conteúdo</span>
              <input
                className="sl-text-field"
                aria-label="Texto do elemento"
                value={sel.kind === "image" ? "" : sel.text}
                disabled={sel.kind === "image"}
                placeholder={sel.kind === "image" ? "imagem" : "Escreva o texto"}
                onFocus={pushHistory}
                onChange={(e) => patch(sel.id, { text: e.target.value })}
              />
            </>
          )}
          <span className="doc-tools-label">Cor</span>
          {COLORS.map((c) => (
            <button
              key={c}
              className="swatch"
              style={{ background: c }}
              title={`Cor ${c}`}
              onClick={() => sel && patchCom(sel.id, { color: c })}
            />
          ))}
          <span className="doc-tools-label">Fundo</span>
          {BGS.map((c) => (
            <button
              key={"bg" + c}
              className="swatch page"
              style={{ background: c }}
              title={`Fundo do slide ${c}`}
              onClick={() => setSlide({ bg: c })}
            />
          ))}
          {sel?.kind === "text" && (
            <>
          <span className="doc-tools-label">Fonte</span>
          <button className="line-bg" title="Menor" onClick={() => sel && patchCom(sel.id, { size: Math.max(12, sel.size - 4) })}>
            A−
          </button>
          <button className="line-bg" title="Maior" onClick={() => sel && patchCom(sel.id, { size: Math.min(160, sel.size + 4) })}>
            A+
          </button>
          <button className={"line-bg" + (sel?.bold ? " on" : "")} onClick={() => sel && patchCom(sel.id, { bold: !sel.bold })}>
            <IconBold size={13} />
          </button>
          <button className={"line-bg" + (sel?.italic ? " on" : "")} onClick={() => sel && patchCom(sel.id, { italic: !sel.italic })}>
            <IconItalic size={13} />
          </button>
          <button className={"line-bg" + (sel?.serif ? " on" : "")} onClick={() => sel && patchCom(sel.id, { serif: !sel.serif })}>
            serif
          </button>
          <button className="line-bg" onClick={() => sel && patchCom(sel.id, { align: "left" })}>
            <IconAlignLeft size={13} />
          </button>
          <button className="line-bg" onClick={() => sel && patchCom(sel.id, { align: "center" })}>
            <IconAlignCenter size={13} />
          </button>
          <button className="line-bg" onClick={() => sel && patchCom(sel.id, { align: "right" })}>
            <IconAlignRight size={13} />
          </button>
            </>
          )}
          {sel?.kind === "image" && (
            <>
              <span className="doc-tools-label">Imagem</span>
              <label className="sl-slider" title="Luz">
                <span>luz</span>
                <input
                  type="range" min="0.4" max="1.8" step="0.05"
                  value={sel.filters?.brightness ?? 1}
                  onChange={(ev) => patchFiltro({ brightness: Number(ev.target.value) })}
                />
              </label>
              <label className="sl-slider" title="Contraste">
                <span>cont</span>
                <input
                  type="range" min="0.4" max="2" step="0.05"
                  value={sel.filters?.contrast ?? 1}
                  onChange={(ev) => patchFiltro({ contrast: Number(ev.target.value) })}
                />
              </label>
              <button className={"line-bg" + (sel.filters?.grayscale ? " on" : "")} title="Preto e branco" onClick={() => patchFiltro({ grayscale: !sel.filters?.grayscale })}>
                P&B
              </button>
              <button className="line-bg" title="Voltar ao original" onClick={() => patchCom(sel.id, { filters: null })}>
                limpar
              </button>
            </>
          )}
          {sel && (
            <>
              {sel.kind === "image" && (
                <button className="line-bg" title="Editar esta imagem na Pintura" onClick={editarNaPintura}>
                  editar na Pintura
                </button>
              )}
              {sel.kind === "text" && (
                <button
                  className="line-bg"
                  title="Editar o texto no lugar"
                  onClick={() => {
                    pushHistory();
                    setEditing(sel.id);
                    setSelected(sel.id);
                  }}
                >
                  editar texto
                </button>
              )}
              <span className="doc-tools-label">Lineart</span>
              <select
                className="sl-select"
                title="Padrão de lineart desta camada"
                value={sel.pattern?.kind ?? ""}
                onChange={(ev) => {
                  const kind = ev.target.value;
                  patchCom(sel.id, {
                    pattern: kind
                      ? { kind, thickness: sel.pattern?.thickness ?? 1.4, color: sel.pattern?.color ?? "#F2603C" }
                      : null,
                  });
                }}
              >
                <option value="">sem padrão</option>
                {PATTERNS.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.nome}
                  </option>
                ))}
              </select>
              <select
                className="sl-select"
                title="Animação de entrada desta camada"
                value={sel.anim ?? "none"}
                onChange={(ev) => patchCom(sel.id, { anim: ev.target.value as El["anim"] })}
              >
                <option value="none">entrada: nenhuma</option>
                <option value="fade">entrada: surgir</option>
                <option value="up">entrada: subir</option>
                <option value="scale">entrada: crescer</option>
                <option value="left">entrada: da esquerda</option>
                <option value="blur">entrada: desfoque</option>
              </select>
              <select
                className="sl-select"
                title="Animação contínua desta camada"
                value={sel.loop ?? "none"}
                onChange={(ev) => patchCom(sel.id, { loop: ev.target.value as El["loop"] })}
              >
                <option value="none">loop: nenhum</option>
                <option value="pulse">loop: pulsar</option>
                <option value="float">loop: flutuar</option>
                <option value="shine">loop: respirar</option>
              </select>
              <button
                className={"line-bg" + (sel.frag ? " on" : "")}
                title="Esta camada entra só no passo (fragmento)"
                onClick={() => patchCom(sel.id, { frag: !sel.frag })}
              >
                em etapas
              </button>
              {sel.pattern && (
                <>
                  <button
                    className="line-bg"
                    title="Linha mais fina"
                    onClick={() => patchCom(sel.id, { pattern: { ...sel.pattern!, thickness: Math.max(0.4, +(sel.pattern!.thickness - 0.2).toFixed(1)) } })}
                  >
                    −
                  </button>
                  <button
                    className="line-bg"
                    title="Linha mais grossa"
                    onClick={() => patchCom(sel.id, { pattern: { ...sel.pattern!, thickness: Math.min(6, +(sel.pattern!.thickness + 0.2).toFixed(1)) } })}
                  >
                    +
                  </button>
                  {["#F2603C", "#9BE564", "#F5F5F0", "#7A7A72"].map((c) => (
                    <button
                      key={c}
                      className="swatch"
                      style={{ background: c }}
                      title={`Linha ${c}`}
                      onClick={() => patchCom(sel.id, { pattern: { ...sel.pattern!, color: c } })}
                    />
                  ))}
                </>
              )}
            </>
          )}
          {sel && (
            <>
          <button className="line-bg" title="Trazer para a frente" onClick={() => trazerParaFrente(true)} disabled={!sel}>
            ↑frente
          </button>
          <button className="line-bg" title="Mandar para trás" onClick={() => trazerParaFrente(false)} disabled={!sel}>
            ↓trás
          </button>
          <button
            className="swatch clear"
            title="Apagar elemento"
            onClick={() => {
              if (!sel) return;
              aplicar((all) => all.map((s, i) => (i === current ? { ...s, els: s.els.filter((x) => x.id !== sel.id) } : s)));
              setSelected(null);
            }}
          >
            <IconTrash size={12} />
          </button>
            </>
          )}
          {!sel && <span className="doc-tools-label">Toque num elemento para editar</span>}
          <span className="tools-spacer" />
          <button className="line-bg" title="Duplicar slide" onClick={duplicarSlide}>
            <IconCopy size={13} /> duplicar
          </button>
          <button className="line-bg danger" title="Excluir slide" onClick={excluirSlide}>
            <IconTrash size={13} />
          </button>
          <span className="slide-count">
            {current + 1} / {slides.length}
          </span>
        </div>

        <div
          className="stage"
          ref={stageRef}
          onClick={(ev) => {
            const t = ev.target as HTMLElement;
            // no toque a seleção chega aqui: o pointerdown do dedo não seleciona
            // (senão a pinca abria a barra de ferramentas e mexia no palco)
            const alvo = t.closest?.(".sl-el") as HTMLElement | null;
            if (alvo?.dataset.el) {
              setSelected(alvo.dataset.el);
              return;
            }
            if (t === ev.currentTarget || t.classList.contains("slide-canvas") || t.classList.contains("canvas-wrap"))
              setSelected(null);
          }}
        >
          {/* o palco fica com o tamanho do encaixe: o zoom é só transform, então
              ampliar não muda o layout nem empurra a barra de ferramentas */}
          <div className="canvas-wrap" style={{ width: SLIDE_W * scale, height: SLIDE_H * scale }}>
            <div
              className="slide-canvas"
              style={{
                width: SLIDE_W,
                height: SLIDE_H,
                // o zoom cresce a partir do centro do palco, mais o arrasto do dedo
                transform:
                  `translate(${pan.x + (SLIDE_W * scale * (1 - zoom)) / 2}px, ` +
                  `${pan.y + (SLIDE_H * scale * (1 - zoom)) / 2}px) scale(${scale * zoom})`,
                background: slide.bg,
                // as alças são medidas em px de tela, então não encolhem com o zoom
                ["--sl-scale" as string]: scale * zoom,
              } as React.CSSProperties}
            >
              {slide.els.map((e) => {
                const isSel = e.id === selected;
                if (e.hidden && !isSel) return null;
                const comum = {
                  left: e.x,
                  top: e.y,
                  width: e.w,
                  height: e.h,
                } as React.CSSProperties;
                if (e.kind === "image") {
                  return (
                    <div
                      key={e.id}
                      data-el={e.id}
                      className={"sl-el img" + (isSel ? " on" : "")}
                      style={comum}
                      onPointerDown={(ev) => startDrag(ev, e, "move")}
                      onClick={(ev) => {
                      ev.stopPropagation();
                      setSelected(e.id);
                    }}
                    >
                      <img
                        src={e.src}
                        alt=""
                        draggable={false}
                        style={{
                          filter: e.filters
                            ? `brightness(${e.filters.brightness}) contrast(${e.filters.contrast}) saturate(${e.filters.saturate})${e.filters.grayscale ? " grayscale(1)" : ""}`
                            : undefined,
                        }}
                      />
                      {e.pattern && (
                        <i
                          className="sl-pat"
                          style={{ backgroundImage: `url("${patternUrl(e.pattern)}")` }}
                        />
                      )}
                      {isSel && (
                        <>
                          <span className="h nw" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                          <span className="h ne" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                          <span className="h sw" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                          <span className="h se" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                        </>
                      )}
                    </div>
                  );
                }
                return (
                  <div
                    key={e.id}
                    data-el={e.id}
                    className={"sl-el" + (isSel ? " on" : "") + (editing === e.id ? " editing" : "")}
                    style={{
                      ...comum,
                      color: e.color,
                      fontSize: e.size,
                      fontWeight: e.bold ? 700 : 400,
                      fontStyle: e.italic ? "italic" : "normal",
                      textAlign: e.align,
                      fontFamily: e.serif ? '"Instrument Serif", Georgia, serif' : '"Inter Tight", system-ui, sans-serif',
                      background: e.fill ?? "transparent",
                      backgroundImage: e.pattern ? `url("${patternUrl(e.pattern)}")` : undefined,
                      backgroundRepeat: e.pattern ? "repeat" : undefined,
                      padding: e.fill ? 18 : 0,
                    }}
                    onPointerDown={(ev) => startDrag(ev, e, "move")}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelected(e.id);
                    }}
                    onDoubleClick={() => {
                      pushHistory();
                      setEditing(e.id);
                      setSelected(e.id);
                    }}
                  >
                    {editing === e.id ? (
                      <div
                        className="sl-input"
                        contentEditable
                        suppressContentEditableWarning
                        autoFocus
                        onBlur={(ev) => {
                          patch(e.id, { text: ev.currentTarget.innerText });
                          setEditing(null);
                        }}
                        onKeyDown={(ev) => {
                          if (ev.key === "Escape") (ev.currentTarget as HTMLDivElement).blur();
                        }}
                      >
                        {e.text}
                      </div>
                    ) : (
                      e.text
                    )}
                    {isSel && editing !== e.id && (
                      <>
                        <span className="h nw" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                        <span className="h ne" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                        <span className="h sw" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                        <span className="h se" onPointerDown={(ev) => startDrag(ev, e, "resize")} />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {zoom > 1.02 && (
            <button
              className="zoom-pill"
              title="Voltar ao tamanho normal"
              onClick={(ev) => {
                ev.stopPropagation();
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
            >
              {zoom.toFixed(1).replace(".", ",")}× · reajustar
            </button>
          )}
        </div>
        {acesso && (acesso.role === "commenter" || acesso.role === "editor") && (
        <div className="sh-comentar">
          <input
            value={comentario}
            placeholder="Comentar neste slide…"
            onChange={(ev) => setComentario(ev.target.value)}
            onKeyDown={async (ev) => {
              if (ev.key !== "Enter" || !comentario.trim()) return;
              const texto = comentario.trim();
              setComentario("");
              try {
                await comentar(acesso.deckId, acesso.jwt, texto, slide.id);
                setMsg("Comentário enviado");
              } catch (e) {
                setMsg("Não deu para comentar: " + (e as Error).message);
              }
            }}
          />
        </div>
      )}
      {compartilhar && (
        <Share
          deckIdLocal={deck.id}
          titulo={deck.title}
          dados={store}
          onClose={() => setCompartilhar(false)}
        />
      )}
      {apresentando && (
        <Present
          slides={slides}
          start={current}
          trans={deck.trans ?? "fade"}
          onExit={() => setApresentando(false)}
        />
      )}
      {msg && <div className="slides-toast">{msg}</div>}
      </main>
    </div>
    )
  );
}
