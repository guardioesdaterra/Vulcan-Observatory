import React, { useMemo, useState } from "react";
import {
  IconSearch,
  IconChevronDown,
  IconChevronRight,
  IconPlus,
  IconHome,
  IconStar,
  IconClock,
  IconTable,
  IconPresentation,
  IconFileText,
  IconBook,
  IconMenu2,
  IconDots,
  IconMessageCircle,
  IconShare3,
  IconWorld,
  IconCheck,
  IconUsers,
  IconDownload,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import DocEditor from "./DocEditor";
import { isConfigured, signInWithGoogle, type SyncStatus } from "./lib/realtime";
import WolfMark from "./WolfMark";

type Page = {
  id: string;
  title: string;
  icon?: "doc" | "book";
  children?: Page[];
};

const tree: Page[] = [
  { id: "p1", title: "Página inicial", icon: "doc" },
];

const activeId = "p1";

function TreeItem({
  page,
  depth = 0,
  onNavigate,
}: {
  page: Page;
  depth?: number;
  onNavigate: (id: string) => void;
}) {
  const [open, setOpen] = useState(depth === 0);
  const isActive = page.id === activeId;
  return (
    <div>
      <div
        className={"tree-row" + (isActive ? " active" : "")}
        style={{ paddingLeft: 8 + depth * 14 }}
        onClick={() => onNavigate(page.id)}
        role="button"
        tabIndex={0}
      >
        {page.children ? (
          <span
            className="tree-caret"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((v) => !v);
            }}
          >
            {open ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
          </span>
        ) : (
          <span className="tree-caret ghost" />
        )}
        <span className="tree-icon">
          {page.icon === "book" ? <IconBook size={15} /> : <IconFileText size={15} />}
        </span>
        <span className="tree-label">{page.title}</span>
      </div>
      {page.children && open
        ? page.children.map((c) => (
            <TreeItem
              key={c.id}
              page={c}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))
        : null}
    </div>
  );
}

export default function App({
  embed = false,
  onOpenSheet,
  onOpenSlides,
}: {
  embed?: boolean;
  onOpenSheet?: () => void;
  onOpenSlides?: () => void;
}) {
  // Sem Supabase configurado o app roda local; com as chaves, o selo reflete
  // o estado real do canal (Realtime) da página aberta.
  const [sync, setSync] = React.useState<SyncStatus>(isConfigured() ? "entrar" : "local");
  const syncLabel =
    sync === "entrar" ? "Entrar"
    : sync === "sincronizado" ? "Sincronizado"
    : sync === "conectando" ? "Conectando"
    : sync === "erro" ? "Sem conexão"
    : sync === "offline" ? "Offline"
    : "Local";
  const syncClick = () => {
    if (!isConfigured()) return;
    setSync("conectando");
    signInWithGoogle().catch(() => setSync("erro"));
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // embed: a barra do app sai de cena; páginas, ferramentas e créditos vão
  // para o menu dentro do workspace.
  const [embedMenu, setEmbedMenu] = useState(false);
  const [current, setCurrent] = useState(activeId);
  const title = useMemo(() => {
    const find = (pages: Page[]): Page | null => {
      for (const p of pages) {
        if (p.id === current) return p;
        if (p.children) {
          const hit = find(p.children);
          if (hit) return hit;
        }
      }
      return null;
    };
    return find(tree)?.title ?? "Página inicial";
  }, [current]);

  return (
    <div className="shell">
      <aside className={"sidebar" + (sidebarOpen ? " open" : "")}>
        <div className="ws">
          <WolfMark size={22} />
          <span className="ws-name">Vulcão Docs</span>
          <IconChevronDown size={14} className="ws-caret" />
          <span className="ws-pill">beta</span>
        </div>

        <div className="search">
          <IconSearch size={15} />
          <input placeholder="Buscar páginas…" />
          <kbd>⌘K</kbd>
        </div>

        <nav className="quick">
          <div className="quick-row">
            <IconHome size={16} /> Início
          </div>
          <div className="quick-row">
            <IconStar size={16} /> Favoritos
          </div>
          <div className="quick-row">
            <IconClock size={16} /> Recentes
          </div>
          <div className="quick-row tool-link" onClick={onOpenSheet} role="button" tabIndex={0}>
            <IconTable size={16} /> Planilhas
          </div>
          <div className="quick-row tool-link" onClick={onOpenSlides} role="button" tabIndex={0}>
            <IconPresentation size={16} /> Apresentações
          </div>
        </nav>

        <div className="space-head">
          <span>Espaço · Observatório</span>
          <IconPlus size={14} />
        </div>
        <div className="tree">
          {tree.map((p) => (
            <TreeItem key={p.id} page={p} onNavigate={setCurrent} />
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
              <small>entre com o Google para editar</small>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="scrim" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="main">
        {embed && (
          <div className="doc-embedbar">
            <button
              className="doc-embed-files"
              onClick={() => setEmbedMenu((v) => !v)}
              aria-expanded={embedMenu}
              aria-label="Páginas"
            >
              <IconMenu2 size={15} />
              <span>Páginas</span>
            </button>
            <span className="doc-embed-title">{title}</span>
            <span className="seg doc-embed-seg" role="group" aria-label="Modo">
              <button className="on">Editar</button>
              <button>Ler</button>
            </span>
            <button
              className={"sync" + (sync === "erro" || sync === "offline" ? " off" : "")}
              onClick={syncClick}
              title={
                isConfigured()
                  ? "Colaboração em tempo real pelo Supabase Realtime"
                  : "Modo local: configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para sincronizar"
              }
            >
              <IconCheck size={13} /> {syncLabel}
            </button>
            {embedMenu && (
              <>
                <div className="doc-embed-scrim" onClick={() => setEmbedMenu(false)} />
                <div className="doc-embed-menu" role="menu">
                  <div className="doc-embed-menu-head">Páginas</div>
                  {tree.map((p) => (
                    <button
                      key={p.id}
                      role="menuitem"
                      className={"doc-embed-item" + (p.id === current ? " on" : "")}
                      onClick={() => {
                        setCurrent(p.id);
                        setEmbedMenu(false);
                      }}
                    >
                      {p.icon === "book" ? <IconBook size={14} /> : <IconFileText size={14} />}
                      {p.title}
                    </button>
                  ))}
                  <div className="doc-embed-sep" />
                  <button
                    role="menuitem"
                    className="doc-embed-item"
                    onClick={() => {
                      setEmbedMenu(false);
                      onOpenSheet?.();
                    }}
                  >
                    <IconTable size={14} /> Planilhas
                  </button>
                  <button
                    role="menuitem"
                    className="doc-embed-item"
                    onClick={() => {
                      setEmbedMenu(false);
                      onOpenSlides?.();
                    }}
                  >
                    <IconPresentation size={14} /> Apresentações
                  </button>
                  <div className="doc-embed-sep" />
                  <a className="doc-embed-item" href="#creditos" onClick={() => setEmbedMenu(false)}>
                    Créditos e licenças
                  </a>
                </div>
              </>
            )}
          </div>
        )}
        <header className="topbar">
          <button
            className="icon-btn only-mobile"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Menu"
          >
            <IconMenu2 size={18} />
          </button>
          <div className="crumbs">
            <span>Observatório</span>
            <i>/</i>
            <span>Biblioteca</span>
            <i>/</i>
            <b>{title}</b>
          </div>
          <div className="top-actions">
            <span className="seg" role="group" aria-label="Modo">
              <button className="on">Editar</button>
              <button>Ler</button>
            </span>
            <button
              className={"sync" + (sync === "erro" || sync === "offline" ? " off" : "")}
              onClick={syncClick}
              title={
                isConfigured()
                  ? "Colaboração em tempo real pelo Supabase Realtime"
                  : "Modo local: configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para sincronizar"
              }
            >
              <IconCheck size={13} /> {syncLabel}
            </button>
            <button className="icon-btn" aria-label="Comentários">
              <IconMessageCircle size={17} />
            </button>
            <button className="icon-btn" aria-label="Compartilhar">
              <IconShare3 size={17} />
            </button>
            <button className="btn-share">
              <IconWorld size={14} /> Compartilhar
            </button>
            <button className="icon-btn hide-mobile" aria-label="Mais">
              <IconDots size={17} />
            </button>
          </div>
        </header>

        <div className="workspace">
        <div className="scroll">
          <article className="page">
            <div className="page-kicker">
              <span className="tag">Documentário</span>
              <span className="dot" />
              <span>Documento novo</span>
            </div>
            <h1 className="page-title">{title}</h1>
            <div className="page-meta">
              <IconUsers size={14} />
              <span>Somente você por enquanto</span>
              <span className="spacer" />
            </div>
            <DocEditor onSync={setSync} />
            <div id="creditos" className="credits-box">
              <b>Créditos</b>
              <p>
                Editor e estilos derivados do <b>Docmost</b> (AGPL-3.0, © Docmost
                and contributors), com sincronização trocada por Supabase
                Realtime. Este espaço não é afiliado ao Docmost. Código do tema
                publicado em licença AGPL-3.0. Planilhas e apresentações:
                interface baseada no <b>CryptPad</b> (AGPL-3.0-or-later, © XWiki
                SAS), não afiliado.
              </p>
            </div>
          </article>
        </div>

        <aside className="rail">
          <div className="rail-head">
            <span>Comentários</span>
            <IconDots size={14} />
          </div>
          <div className="rail-empty">
            Nenhum comentário ainda. Selecione um trecho e comente para a equipe ver aqui.
          </div>
          <div className="reply-box">Escreva um comentário…</div>
        </aside>
        </div>
      </main>
    </div>
  );
}
