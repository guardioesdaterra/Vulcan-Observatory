// Painel de compartilhamento: salva o deck no servidor e cria um link por papel.
// Cada link é uma capacidade: quem tem o link entra com aquele papel, sem conta.
import * as React from "react";
import {
  criarDeck,
  criarLink,
  linkDoPapel,
  PRECISA_ENTRAR,
  revogarLink,
  salvarDeck,
  type Papel,
} from "./api";

const PAPEIS: { id: Papel; nome: string; o_que: string }[] = [
  { id: "reader", nome: "Leitor", o_que: "abre e navega, não escreve nada" },
  { id: "commenter", nome: "Comentarista", o_que: "comenta por slide, não edita o deck" },
  { id: "editor", nome: "Editor", o_que: "edita o conteúdo, não mexe nos acessos" },
  { id: "watcher", nome: "Assistente (ao vivo)", o_que: "segue a apresentação do host: slide, caneta e texto" },
];

export default function Share({
  deckIdLocal,
  titulo,
  dados,
  onClose,
}: {
  deckIdLocal: string;
  titulo: string;
  dados: unknown;
  onClose: () => void;
}) {
  const chaveId = `vulcao.slides.cloud.${deckIdLocal}`;
  const [cloudId, setCloudId] = React.useState<string | null>(() => {
    try {
      return localStorage.getItem(chaveId);
    } catch {
      return null;
    }
  });
  const [links, setLinks] = React.useState<Partial<Record<Papel, string>>>({});
  const [estado, setEstado] = React.useState<string>("");
  const [erro, setErro] = React.useState<string | null>(null);
  const [copiado, setCopiado] = React.useState<Papel | null>(null);
  const [precisaEntrar, setPrecisaEntrar] = React.useState(false);

  const tratarErro = (e: unknown) => {
    const msg = String((e as Error).message || e);
    setPrecisaEntrar(msg === PRECISA_ENTRAR);
    setErro(msg);
    ocupado("");
  };

  const ocupado = (t: string) => setEstado(t);

  const publicar = async () => {
    setErro(null);
    ocupado("salvando no servidor…");
    try {
      let id = cloudId;
      if (!id) {
        id = await criarDeck(titulo || "Apresentação");
        try {
          localStorage.setItem(chaveId, id);
        } catch {
          /* ignora */
        }
        setCloudId(id);
      }
      await salvarDeck(id, dados);
      ocupado("deck salvo no servidor");
      return id;
    } catch (e) {
      tratarErro(e);
      return null;
    }
  };

  const gerar = async (role: Papel) => {
    setErro(null);
    setPrecisaEntrar(false);
    ocupado(`preparando link de ${role}…`);
    // sem deck no servidor ainda: publica antes, para o clique nunca ser mudo
    let id = cloudId;
    if (!id) {
      id = await publicar();
      if (!id) return;
    }
    ocupado(`criando link de ${role}…`);
    try {
      const token = await criarLink(id, role);
      setLinks((l) => ({ ...l, [role]: token }));
      ocupado("");
    } catch (e) {
      tratarErro(e);
    }
  };

  const revogar = async (role: Papel) => {
    const token = links[role];
    if (!cloudId || !token) return;
    ocupado(`revogando ${role}…`);
    try {
      await revogarLink(cloudId, token);
      setLinks((l) => ({ ...l, [role]: undefined }));
      ocupado("link revogado — quem estiver com ele perde a tela na hora");
    } catch (e) {
      tratarErro(e);
    }
  };

  const copiar = async (role: Papel) => {
    const token = links[role];
    if (!token) return;
    try {
      await navigator.clipboard.writeText(linkDoPapel(token));
      setCopiado(role);
      setTimeout(() => setCopiado(null), 1600);
    } catch {
      setErro("não deu para copiar; selecione o link na mão");
    }
  };

  return (
    <div className="sh-scrim" onClick={onClose}>
      <div className="sh" onClick={(ev) => ev.stopPropagation()}>
        <header className="sh-top">
          <div>
            <h2>Compartilhar</h2>
            <p>{titulo}</p>
          </div>
          <button className="sh-x" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <div className="sh-estado">
          <span className={"sh-dot" + (cloudId ? " on" : "")} />
          {cloudId ? "deck no servidor" : "deck só neste aparelho"}
          <button className="sh-btn" onClick={publicar}>
            {cloudId ? "Atualizar conteúdo" : "Salvar no servidor"}
          </button>
        </div>

        <ul className="sh-lista">
          {PAPEIS.map((p) => {
            const token = links[p.id];
            return (
              <li key={p.id} className={"sh-item" + (token ? " on" : "")}>
                <div className="sh-info">
                  <b>{p.nome}</b>
                  <span>{p.o_que}</span>
                  {token && <code className="sh-link">{linkDoPapel(token)}</code>}
                </div>
                <div className="sh-acoes">
                  {!token ? (
                    <button className="sh-btn" onClick={() => gerar(p.id)}>
                      Criar link
                    </button>
                  ) : (
                    <>
                      <button className="sh-btn" onClick={() => copiar(p.id)}>
                        {copiado === p.id ? "copiado" : "Copiar"}
                      </button>
                      <button className="sh-btn perigo" onClick={() => revogar(p.id)}>
                        Revogar
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {estado && <p className="sh-msg">{estado}</p>}
        {erro && (
          <div className="sh-erro">
            {erro}
            {precisaEntrar && (
              <a className="sh-entrar" href="/conta" target="_blank" rel="noopener">
                Entrar na minha conta
              </a>
            )}
          </div>
        )}
        <p className="sh-nota">
          Quem abre um link não precisa de conta. Revogar corta o acesso na hora para quem estiver assistindo
          e no próximo acesso para os outros.
        </p>
      </div>
    </div>
  );
}
