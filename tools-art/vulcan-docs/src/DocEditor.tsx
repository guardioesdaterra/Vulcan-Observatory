import React from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { TextAlign } from "@tiptap/extension-text-align";
import { Highlight } from "@tiptap/extension-highlight";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { Typography } from "@tiptap/extension-typography";
import { Extension, Node, mergeAttributes } from "@tiptap/core";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
// Docmost's own editor styles (AGPL-3.0, © Docmost and contributors).
import "./docmost-styles/index.css";
import ExportMenu from "./doc/ExportMenu";
import { openPage, type PageSession, type SyncStatus } from "./lib/realtime";

// Callout block: Docmost renders its own node view; this keeps the same
// markup (div[data-type="callout"]) so Docmost's CSS applies unchanged.
const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes() {
    return { emoji: { default: "⚠️" } };
  },
  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-type": "callout", class: "callout" }),
      0,
    ];
  },
});

// Section/block background: a real background colour on any block, stored as
// data-bg so it survives copy/paste and travels in the exported HTML/PDF.
const BlockBg = Extension.create({
  name: "blockBg",
  addGlobalAttributes() {
    return [
      {
        types: [
          "paragraph",
          "heading",
          "bulletList",
          "orderedList",
          "blockquote",
          "codeBlock",
          "table",
          "callout",
          "taskList",
        ],
        attributes: {
          bg: {
            default: null,
            parseHTML: (el) => el.getAttribute("data-bg"),
            renderHTML: (attrs) =>
              attrs.bg ? { "data-bg": attrs.bg, style: `background-color:${attrs.bg}` } : {},
          },
        },
      },
    ];
  },
});

// Documento em branco: o app abre sem conteúdo de exemplo.
const content = `<p></p>`;

export default function DocEditor({ onSync }: { onSync?: (s: SyncStatus) => void }) {
  const [pageBg, setPageBg] = React.useState<string | null>(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }),
      Color,
      TextStyle,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "Escreva, ou aperte “/” para comandos…" }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Typography,
      Subscript,
      Superscript,
      Callout,
      BlockBg,
    ],
    content,
    editorProps: {
      attributes: { class: "ProseMirror vulcao-editor" },
    },
    onUpdate: ({ editor: ed }) => {
      void sessionRef.current?.save(ed.getJSON());
    },
  });

  // Sincronização: snapshot + canal de broadcast da página (Supabase Realtime).
  const sessionRef = React.useRef<PageSession | null>(null);
  React.useEffect(() => {
    let alive = true;
    void openPage("prata-ativa", null, (json) => {
      if (!alive || !editor) return;
      const remote = JSON.stringify(json);
      if (remote === JSON.stringify(editor.getJSON())) return;
      editor.commands.setContent(json as never);
    }).then((session) => {
      if (!alive) {
        session.destroy();
        return;
      }
      sessionRef.current = session;
      session.onStatus((st) => onSync?.(st));
    });
    return () => {
      alive = false;
      sessionRef.current?.destroy();
      sessionRef.current = null;
    };
  }, [editor, onSync]);

  // Paint the whole section: from the block under the cursor up to the next
  // heading of the same (or higher) level. Clicking again removes the colour.
  const paintSection = (color: string) => {
    if (!editor) return;
    const { state } = editor;
    const doc = state.doc;
    const idx = state.selection.$from.index(0);
    const cur = doc.child(idx);
    const isHeading = cur.type.name === "heading";
    const level = isHeading ? (cur.attrs.level as number) ?? 1 : 0;
    let endIdx = doc.childCount;
    for (let i = idx + 1; i < doc.childCount; i++) {
      const n = doc.child(i);
      if (n.type.name !== "heading") continue;
      if (!isHeading || ((n.attrs.level as number) ?? 1) <= level) {
        endIdx = i;
        break;
      }
    }
    const already = cur.attrs.bg === color;
    const next = already ? null : color;
    const tr = state.tr;
    let pos = 0;
    for (let i = 0; i < endIdx; i++) {
      const n = doc.child(i);
      if (i >= idx) tr.setNodeMarkup(pos, undefined, { ...n.attrs, bg: next });
      pos += n.nodeSize;
    }
    editor.view.dispatch(tr);
  };

  return (
    <div
      className="editor-container"
      style={pageBg ? { background: pageBg, borderRadius: 14, padding: "14px 18px" } : undefined}
    >
      <div className="editor-actions">
        <ExportMenu
          title="Documento sem título"
          pageBg={pageBg}
          getJson={() => editor?.getJSON() ?? { type: "doc", content: [] }}
          getHtml={() => editor?.getHTML() ?? ""}
        />
      </div>
      <div className="doc-tools">
        <span className="doc-tools-label">Página</span>
        {[null, "#0a0a0a", "#141110", "#1f1b19", "#2a1510", "#0f1a14"].map((c) => (
          <button
            key={String(c)}
            className="swatch page"
            style={c ? { background: c } : undefined}
            title={c ? `Fundo da página ${c}` : "Sem fundo (padrao)"}
            onClick={() => setPageBg(c)}
          >
            {c ? "" : "\u2205"}
          </button>
        ))}
        <span className="doc-tools-label">Cor</span>
        {["#ff4b1f", "#ffd0c2", "#5fd08f", "#ffd166", "#8ab4ff", "#f5efe8", "#a8a09a"].map((c) => (
          <button
            key={c}
            className="swatch"
            style={{ background: c }}
            title={`Texto ${c}`}
            onClick={() => editor?.chain().focus().setColor(c).run()}
          />
        ))}
        <span className="doc-tools-label">Fundo</span>
        {["#ff4b1f", "#ffd0c2", "#5fd08f", "#ffd166", "#8ab4ff", "#3a3330"].map((c) => (
          <button
            key={"bg" + c}
            className="swatch bg"
            style={{ background: c }}
            title={`Fundo ${c}`}
            onClick={() => editor?.chain().focus().toggleHighlight({ color: c }).run()}
          />
        ))}
        <button
          className="line-bg"
          title="Pintar a linha inteira (bloco onde esta o cursor)"
          onClick={() => {
            if (!editor) return;
            const { from } = editor.state.selection;
            const $from = editor.state.doc.resolve(from);
            const start = $from.start($from.depth);
            const end = $from.end($from.depth);
            editor
              .chain()
              .focus()
              .setTextSelection({ from: start, to: end })
              .toggleHighlight({ color: "#ffd0c2" })
              .run();
          }}
        >
          linha
        </button>
        <button
          className="line-bg"
          title="Pintar a seção inteira (do bloco atual até o próximo título)"
          onClick={() => paintSection("#2a1510")}
        >
          seção
        </button>
        <button
          className="line-bg"
          title="Pintar a seção inteira em verde-escuro"
          onClick={() => paintSection("#0f1a14")}
        >
          seção ▾
        </button>
        <button
          className="swatch clear"
          title="Tirar cor e fundo"
          onClick={() => editor?.chain().focus().unsetColor().unsetHighlight().run()}
        >
          ×
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
