# Integração DJ-VULCÃO → VULCÃO ÁUDIO

O editor é outro documento e precisa de isolamento de origem (threads de
WebAssembly), então **não dá para embutir em iframe**: a integração é por link e
por IndexedDB, que é a mesma origem (vulcao.org).

## 1. Lado do DJ (grava)

Depois de gravar, o DJ grava a gravação no IndexedDB:

```js
const db = await new Promise((ok, err) => {
  const r = indexedDB.open('dj-vulcao-editor', 1);
  r.onupgradeneeded = () => {
    const d = r.result;
    if (!d.objectStoreNames.contains('handoff'))
      d.createObjectStore('handoff', { keyPath: 'id' });
  };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => err(r.error);
});

const id = crypto.randomUUID();          // ou 'latest' não precisa: o editor acha o mais novo
const tx = db.transaction('handoff', 'readwrite');
tx.objectStore('handoff').put({
  id,
  name: 'gravacao-dj.wav',
  mime: 'audio/wav',
  bytes: blob,                            // Blob da gravação
  size: blob.size,
  createdAt: Date.now(),
  source: 'dj',
  meta: { projeto, duracao, decks }
});
await new Promise((ok) => (tx.oncomplete = ok));
db.close();

// abre o editor já com a gravação
window.open(`/ferramentas/audio/app/?dj-handoff=${id}`, '_blank', 'noopener');
```

Botão de reserva: um link simples para `/ferramentas/audio/app/` (o usuário
arrasta o arquivo depois).

## 2. Lado do editor (lê) — já implementado em `dj-handoff.js`

- Aceita `?dj-handoff=<id>`, `#dj-handoff=<id>` e `<id> = latest` (mais novo por
  `createdAt`).
- Lê o registro, monta um `File` com o `name`, **apaga o registro** e entrega o
  arquivo ao app como se tivesse sido escolhido em Arquivo > Abrir (o Wavacity
  não tem arrastar-e-soltar: arquivo só entra pelo `<input type=file>` que ele
  cria; o editor dispara Ctrl+O no canvas e preenche esse input).
- Sem db ou sem o id: abre vazio, sem erro.

## 3. Teste rápido (1 minuto, em navegador real)

No console de `https://vulcao.org/ferramentas/audio/app/`:

```js
const r = indexedDB.open('dj-vulcao-editor', 1);
r.onupgradeneeded = () => r.result.createObjectStore('handoff', { keyPath: 'id' });
r.onsuccess = async () => {
  const blob = await (await fetch('/caminho/qualquer.wav')).blob();
  const tx = r.result.transaction('handoff', 'readwrite');
  tx.objectStore('handoff').put({ id: 't1', name: 'teste.wav', mime: 'audio/wav',
    bytes: blob, size: blob.size, createdAt: Date.now(), source: 'teste', meta: {} });
  tx.oncomplete = () => { r.result.close(); location.href = '?dj-handoff=t1'; };
};
```

Esperado: o editor abre com a faixa `teste.wav` já carregada, sem diálogo de
arquivo, e o registro desaparece do IndexedDB.
