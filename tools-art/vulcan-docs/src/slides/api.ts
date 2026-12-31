// Cliente das rotas de compartilhamento do Vulcão Slides.
//
// Base configurável de propósito: o Worker de preview serve /api/slides/*, e a
// produção pode servir outro host. Ordem: ?api= na URL, depois o que estiver
// salvo em localStorage, depois o preview.
const PADRAO = "https://vulcan-preview.earthguardians-host.workers.dev/api/slides";

export const apiBase = (): string => {
  try {
    const q = new URLSearchParams(location.search).get("api");
    if (q) return q.replace(/\/+$/, "");
  } catch {
    /* sem location */
  }
  try {
    const s = localStorage.getItem("vulcao.slides.api");
    if (s) return s.replace(/\/+$/, "");
  } catch {
    /* sem storage */
  }
  return PADRAO;
};

export const setApiBase = (url: string) => {
  try {
    localStorage.setItem("vulcao.slides.api", url.replace(/\/+$/, ""));
  } catch {
    /* ignora */
  }
};

export type Papel = "editor" | "commenter" | "reader" | "watcher";

export class ApiError extends Error {
  status: number;
  constructor(msg: string, status: number) {
    super(msg);
    this.status = status;
  }
}

const pedir = async (metodo: string, caminho: string, opts: { token?: string | null; body?: unknown } = {}) => {
  const r = await fetch(`${apiBase()}${caminho}`, {
    method: metodo,
    headers: {
      "content-type": "application/json",
      ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  let json: any = null;
  try {
    json = await r.json();
  } catch {
    /* sem corpo */
  }
  if (!r.ok) {
    const msg = json?.error || json?.message || `HTTP ${r.status}`;
    throw new ApiError(msg, r.status);
  }
  return json;
};

// A sessão Google do site vira um JWT curto com claim de dono.
let tokenCache: { jwt: string; ate: number } | null = null;
export const PRECISA_ENTRAR = "Entre na sua conta do Observatório para criar links.";

export const tokenDoDono = async (forcar = false): Promise<string> => {
  if (!forcar && tokenCache && tokenCache.ate > Date.now() + 30_000) return tokenCache.jwt;
  let r: any;
  try {
    r = await pedir("POST", "/token", {});
  } catch (e) {
    // mensagem explícita em vez de erro engolido: sem sessão, sem rede ou
    // servidor fora do ar precisam dizer coisas diferentes
    const st = e instanceof ApiError ? e.status : 0;
    if (st === 401 || st === 403) throw new ApiError(PRECISA_ENTRAR, st);
    if (st === 0) throw new ApiError("Não deu para falar com o servidor de links. Verifique a conexão e tente de novo.", 0);
    if (st >= 500) throw new ApiError("O servidor de links ainda não está no ar.", st);
    throw e;
  }
  const jwt = r?.jwt || r?.token || r?.access_token;
  if (!jwt) throw new ApiError(PRECISA_ENTRAR, 401);
  tokenCache = { jwt, ate: Date.now() + 9 * 60_000 };
  return jwt;
};

export const criarDeck = async (title: string) => {
  const jwt = await tokenDoDono();
  const r = await pedir("POST", "/deck", { token: jwt, body: { title } });
  const id = r?.id || r?.deck?.id;
  if (!id) throw new Error("o Worker não devolveu o id do deck");
  return id as string;
};

export const salvarDeck = async (id: string, data: unknown) => {
  const jwt = await tokenDoDono();
  return pedir("PUT", `/deck/${id}`, { token: jwt, body: { data } });
};

export const lerDeck = async (id: string, token?: string) =>
  pedir("GET", `/deck/${id}`, { token: token ?? (await tokenDoDono()) });

export const criarLink = async (deckId: string, role: Papel) => {
  const jwt = await tokenDoDono();
  const r = await pedir("POST", `/deck/${deckId}/share`, { token: jwt, body: { role } });
  const token = r?.token || r?.share?.token;
  if (!token) throw new Error("o Worker não devolveu o token do link");
  return token as string;
};

export const revogarLink = async (deckId: string, token: string) => {
  const jwt = await tokenDoDono();
  return pedir("DELETE", `/deck/${deckId}/share/${token}`, { token: jwt });
};

export const resolverLink = async (token: string) => {
  const r = await pedir("POST", "/share/resolve", { body: { token } });
  const jwt = r?.jwt || r?.access_token;
  if (!jwt) throw new Error("link inválido ou revogado");
  return { jwt: jwt as string, deckId: (r?.deck_id || r?.deck || "") as string, role: (r?.role || "") as Papel };
};

export const comentar = async (deckId: string, jwt: string, body: string, slideId?: string) =>
  pedir("POST", `/deck/${deckId}/comment`, { token: jwt, body: { body, slide_id: slideId } });

export const linkDoPapel = (token: string) =>
  `${location.origin}${location.pathname}?tool=apresentacoes&share=${encodeURIComponent(token)}`;
