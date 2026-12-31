/**
 * Sincronização do Vulcão Docs sem servidor próprio.
 *
 * O Docmost usa Hocuspocus (WebSocket) + Postgres + Redis para colaboração.
 * Aqui a troca é: Yjs sobre Supabase Realtime (broadcast), com snapshot
 * periódico na tabela vulcao_docs.pages. Não existe processo nosso rodando:
 * é o navegador falando direto com o Supabase.
 *
 * Modo local: sem VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY o módulo roda em
 * memória (o protótipo continua funcionando) e `status()` diz "local".
 */
import * as Y from "yjs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type DocIdentity = { userId: string; name: string; color: string };

export type PageRow = {
  id: string;
  space_id: string;
  title: string;
  content: unknown;
  ydoc_state?: string | null;
  updated_at: string;
};

export type SyncStatus = "local" | "entrar" | "conectando" | "sincronizado" | "offline" | "erro";

export const channelName = (pageId: string) => `docs:page:${pageId}`;

const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? "";

export const isConfigured = () => Boolean(URL_ && KEY);

let client: SupabaseClient | null = null;
export const supabase = () => {
  if (!isConfigured()) return null;
  client ??= createClient(URL_, KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
};

/** Login Google com escopo drive.file (para o Vulcan Drive guardar os anexos). */
export const signInWithGoogle = async (redirectTo = window.location.href) => {
  const sb = supabase();
  if (!sb) throw new Error("Supabase não configurado neste build.");
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      scopes: "https://www.googleapis.com/auth/drive.file",
      queryParams: { access_type: "offline", prompt: "consent" },
    },
  });
  if (error) throw error;
};

export const signOut = async () => {
  await supabase()?.auth.signOut();
};

export type PageSession = {
  doc: Y.Doc;
  destroy: () => void;
  status: () => SyncStatus;
  onStatus: (fn: (s: SyncStatus) => void) => void;
  save: (content: unknown) => Promise<void>;
};

const b64 = (bytes: Uint8Array) => {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/**
 * Abre a página: carrega o snapshot, entra no canal de broadcast e devolve
 * uma sessão. `onRemote` recebe o estado remoto em JSON do editor.
 */
export const openPage = async (
  pageId: string,
  initialContent: unknown,
  onRemote: (json: unknown) => void,
): Promise<PageSession> => {
  const doc = new Y.Doc();
  const sb = supabase();
  let status: SyncStatus = sb ? "conectando" : "local";
  const listeners = new Set<(s: SyncStatus) => void>();
  const setStatus = (s: SyncStatus) => {
    status = s;
    listeners.forEach((fn) => fn(s));
  };

  // sem sessão não adianta consultar: RLS nega anônimo. Fica em "entrar".
  let session = null;
  if (sb) {
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (!session) {
      setStatus("entrar");
      return {
        doc,
        save: async () => {},
        status: () => status,
        onStatus: (fn) => {
          listeners.add(fn);
          fn(status);
        },
        destroy: () => doc.destroy(),
      };
    }
  }

  // 1) snapshot guardado na tabela
  if (sb) {
    const { data, error } = await sb
      .from("pages")
      .select("ydoc_state, content")
      .eq("id", pageId)
      .maybeSingle();
    if (error) setStatus("erro");
    else if (data?.ydoc_state) Y.applyUpdate(doc, unb64(data.ydoc_state as string), "snapshot");
    else if (data?.content) Y.applyUpdate(doc, Y.encodeStateAsUpdate(doc), "snapshot");
  }

  // 2) canal de broadcast da página
  let channel: ReturnType<NonNullable<ReturnType<typeof supabase>>["channel"]> | null = null;
  if (sb) {
    channel = sb.channel(channelName(pageId), { config: { broadcast: { self: false } } });
    channel.on("broadcast", { event: "yupdate" }, ({ payload }: { payload: { update: string } }) => {
      Y.applyUpdate(doc, unb64(payload.update), "remote");
    });
    channel.subscribe((s) => {
      if (s === "SUBSCRIBED") setStatus("sincronizado");
      else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") setStatus("erro");
      else if (s === "CLOSED") setStatus("offline");
    });
  }

  // 3) sai para os outros e avisa a interface
  doc.on("update", (update: Uint8Array, origin: unknown) => {
    // mudança vinda de outra pessoa: avisa a interface e não reenvia
    if (origin === "remote") {
      const remote = doc.getMap("content").get("json");
      if (remote !== undefined) onRemote(remote);
      return;
    }
    // snapshot inicial e o nosso próprio autosave não voltam para a tela
    if (origin === "snapshot" || origin === "local") return;
    channel?.send({ type: "broadcast", event: "yupdate", payload: { update: b64(update) } });
  });

  // 4) autosave com debounce
  let timer: ReturnType<typeof setTimeout> | null = null;
  let last: unknown = initialContent;
  const save = async (content: unknown) => {
    last = content;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      doc.transact(() => doc.getMap("content").set("json", last), "local");
      if (!sb) return;
      const { error } = await sb.from("pages").upsert({
        id: pageId,
        content: last,
        ydoc_state: b64(Y.encodeStateAsUpdate(doc)),
        updated_at: new Date().toISOString(),
      });
      setStatus(error ? "erro" : "sincronizado");
    }, 1500);
  };

  return {
    doc,
    save,
    status: () => status,
    onStatus: (fn) => {
      listeners.add(fn);
      fn(status);
    },
    destroy: () => {
      if (timer) clearTimeout(timer);
      channel?.unsubscribe();
      doc.destroy();
    },
  };
};
