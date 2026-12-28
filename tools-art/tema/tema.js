/* Personalização do tema Vulcanic, compartilhada por todas as ferramentas.
   Guarda a escolha em localStorage e aplica em <html>; o evento storage
   sincroniza as abas e as molduras do Vulcão Editor sem recarregar. */

const CHAVE = 'vo-tema';
const PADRAO = { accent: 'lava', glass: 'suave', corners: 'retos', lang: '' };

const T = {
  pt: { title: 'Aparência', accent: 'Destaque', lava: 'Lava', vermelho: 'Vermelho', verde: 'Verde', glass: 'Vidro', suave: 'Suave', forte: 'Forte', off: 'Sem', corners: 'Cantos', retos: 'Retos', suaves: 'Suaves', open: 'Aparência', close: 'Fechar' },
  en: { title: 'Appearance', accent: 'Accent', lava: 'Lava', vermelho: 'Red', verde: 'Green', glass: 'Glass', suave: 'Soft', forte: 'Strong', off: 'Off', corners: 'Corners', retos: 'Square', suaves: 'Soft', open: 'Appearance', close: 'Close' },
};

export function ler() {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    return { ...PADRAO, ...v };
  } catch { return { ...PADRAO }; }
}

export function aplicar(prefs = ler()) {
  const el = document.documentElement;
  el.dataset.accent = prefs.accent;
  el.dataset.glass = prefs.glass;
  el.dataset.corners = prefs.corners;
  return prefs;
}

export function salvar(patch) {
  const next = { ...ler(), ...patch };
  localStorage.setItem(CHAVE, JSON.stringify(next));
  aplicar(next);
  return next;
}

// Toda página que importa o tema já aplica a escolha salva, inclusive dentro
// das molduras do Vulcão Editor, e escuta mudanças feitas em outra aba/moldura.
if (typeof window !== 'undefined') {
  const sincronizar = () => aplicar(ler());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar);
  else sincronizar();
  window.addEventListener('storage', (e) => { if (!e.key || e.key === CHAVE) sincronizar(); });
  window.addEventListener('message', (e) => { if (e.data === 'vo-tema') sincronizar(); });
}

export function montarTema() {
  const lang = () => (localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt');
  let prefs = aplicar();

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'vk-btn';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '◐';

  const sheet = document.createElement('div');
  sheet.className = 'vk-sheet';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', 'Aparência');

  const linha = (chave, rotulo, opcoes) => {
    const row = document.createElement('div');
    row.className = 'vk-row';
    const label = document.createElement('span');
    label.textContent = rotulo;
    const box = document.createElement('div');
    box.className = 'vk-opts';
    for (const [valor, texto, cor] of opcoes) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.valor = valor;
      b.dataset.chave = chave;
      if (cor) {
        const sw = document.createElement('i');
        sw.className = 'vk-swatch';
        sw.style.background = cor;
        b.appendChild(sw);
      }
      b.appendChild(document.createTextNode(texto));
      b.setAttribute('aria-pressed', String(prefs[chave] === valor));
      box.appendChild(b);
    }
    row.append(label, box);
    return row;
  };

  function render() {
    const t = T[lang()];
    sheet.textContent = '';
    const h = document.createElement('h2');
    h.textContent = t.title;
    sheet.appendChild(h);
    sheet.appendChild(linha('accent', t.accent, [['lava', t.lava, '#ff4a1c'], ['vermelho', t.vermelho, '#e02424'], ['verde', t.verde, '#3ddc84']]));
    sheet.appendChild(linha('glass', t.glass, [['suave', t.suave], ['forte', t.forte], ['off', t.off]]));
    sheet.appendChild(linha('corners', t.corners, [['retos', t.retos], ['suaves', t.suaves]]));
    btn.setAttribute('aria-label', t.open);
  }

  sheet.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-chave]');
    if (!b) return;
    prefs = salvar({ [b.dataset.chave]: b.dataset.valor });
    for (const o of sheet.querySelectorAll(`button[data-chave="${b.dataset.chave}"]`)) {
      o.setAttribute('aria-pressed', String(o.dataset.valor === prefs[b.dataset.chave]));
    }
  });

  btn.addEventListener('click', () => {
    const open = sheet.hidden;
    sheet.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) render();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sheet.hidden) { sheet.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  });

  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === CHAVE) { prefs = ler(); if (!sheet.hidden) render(); }
  });

  render();
  // no topo do site quando existe; senão no cabeçalho da ferramenta
  const vhTools = document.querySelector('.vh-tools');
  const head = document.querySelector('.head') || document.querySelector('.top');
  if (vhTools) { btn.classList.add('vh-ic'); btn.style.position = 'static'; btn.style.right = 'auto'; btn.style.top = 'auto'; vhTools.insertBefore(btn, vhTools.firstChild); }
  else if (head) head.appendChild(btn);
  else document.body.appendChild(btn);
  document.body.appendChild(sheet);
}
