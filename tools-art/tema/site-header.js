/* Barra do topo do vulcao.org dentro das ferramentas estáticas. */
const LINKS = [
  { to: '/', l: 'Início', en: 'Home' },
  { to: '/mapa', l: 'Mapa', en: 'Map' },
  { to: '/barragens', l: 'Barragens', en: 'Dams' },
  { to: '/explorar', l: 'Explorar', en: 'Explore' },
  { to: '/posts', l: 'Posts', en: 'Posts' },
  { to: '/jornal', l: 'Jornal', en: 'Journal' },
  { to: '/ferramentas', l: 'Ferramentas', en: 'Tools' },
  { to: '/biblioteca', l: 'Biblioteca', en: 'Library' },
];

export function montarHeader({ atual = '/ferramentas', en = false } = {}) {
  if (document.querySelector('.vh')) return;
  const idioma = () => (localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt');

  const h = document.createElement('header');
  h.className = 'vh vh-shared';
  const bar = document.createElement('div');
  bar.className = 'vh-bar';

  const logo = document.createElement('a');
  logo.className = 'vh-logo';
  logo.href = '/';
  logo.setAttribute('aria-label', 'Observatório do Vulcão');
  const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  mark.setAttribute('viewBox', '0 0 24 24');
  mark.setAttribute('width', '26');
  mark.setAttribute('height', '26');
  mark.setAttribute('aria-hidden', 'true');
  mark.style.flex = 'none';
  mark.innerHTML = '<path fill="#ff723b" d="M2 20 9 5l3.4 7.2L14.8 8 22 20z"/><path fill="#0e0b09" d="M9 9.6 10.7 13h-3.4z"/>';
  const wm = document.createElement('span');
  wm.className = 'vh-wm';
  wm.textContent = 'Observatório do Vulcão';
  logo.append(mark, wm);

  const nav = document.createElement('nav');
  nav.className = 'vh-nav';
  nav.setAttribute('aria-label', 'Principal');
  for (const l of LINKS) {
    const a = document.createElement('a');
    a.href = l.to;
    a.textContent = idioma() === 'en' ? l.en : l.l;
    if (l.to === atual) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  }

  const tools = document.createElement('div');
  tools.className = 'vh-tools';
  const lang = document.createElement('div');
  lang.className = 'vh-lang';
  lang.setAttribute('role', 'group');
  lang.setAttribute('aria-label', 'Idioma / Language');
  for (const code of ['pt', 'en']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = code.toUpperCase();
    b.className = idioma() === code ? 'on' : '';
    b.setAttribute('aria-pressed', String(idioma() === code));
    b.addEventListener('click', () => {
      localStorage.setItem('vo-tool-lang', code);
      location.reload();
    });
    lang.appendChild(b);
  }
  tools.appendChild(lang);

  bar.append(logo, nav, tools);
  h.appendChild(bar);
  document.body.prepend(h);
  document.documentElement.classList.add('has-site-header');
  return h;
}
