// Marca as rotas de ferramenta com a classe `tool-page` no <html>, que é o que faz o
// dock do site sair da frente (regras em assets/css/main.css). Antes só o ToolFrame
// fazia isso; Legendas, Leitor PDF, Juntar PDF e Rádio não usam ToolFrame e por isso
// ficavam com o dock sempre por cima do rodapé da ferramenta.
//
// O hub (/ferramentas/) e a raiz do editor (/editor/) são páginas do site, não
// ferramentas: nelas o dock do site fica normalmente.
//
// Nessas páginas sem ToolFrame não existe a alça dele, então a alça é criada aqui:
// mesmo desenho e mesmo comportamento (toque sobe o dock, toque de novo desce).
export default defineNuxtPlugin(() => {
  const rotas = [/^\/ferramentas(\/|$)/, /^\/editor(\/|$)/, /^\/dj(\/|$)/]
  const indices = [/^\/ferramentas\/?$/, /^\/editor\/?$/]
  const ALCA = 'vo-dock-handle'

  const marcar = (p: string) => {
    const dentro = rotas.some((r) => r.test(p)) && !indices.some((r) => r.test(p))
    document.documentElement.classList.toggle('tool-page', dentro)
    if (!dentro) document.documentElement.classList.remove('tool-dock-up')
    alca(dentro)
  }

  const alca = (dentro: boolean) => {
    const existente = document.querySelector<HTMLElement>('.' + ALCA)
    if (!dentro) { existente?.remove(); return }
    if (existente || document.querySelector('.tf-dock-h')) return // ToolFrame já tem a dele
    const b = document.createElement('button')
    b.type = 'button'
    b.className = ALCA
    b.setAttribute('aria-label', 'Abrir a navegação do Vulcão')
    b.setAttribute('aria-expanded', 'false')
    b.textContent = '▴'
    Object.assign(b.style, {
      position: 'fixed', left: '50%', bottom: '0', transform: 'translateX(-50%)',
      zIndex: '90', width: '46px', height: '22px', padding: '0', border: '0',
      borderRadius: '12px 12px 0 0', background: 'rgba(20,16,14,.86)',
      color: '#f4efe9', font: '600 12px/1 system-ui,sans-serif', cursor: 'pointer',
      backdropFilter: 'blur(6px)', webkitBackdropFilter: 'blur(6px)',
    } as Partial<CSSStyleDeclaration>)
    b.addEventListener('click', () => {
      const aberto = document.documentElement.classList.toggle('tool-dock-up')
      b.textContent = aberto ? '▾' : '▴'
      b.setAttribute('aria-expanded', String(aberto))
    })
    // P51: a alca tem 22 px de altura. A area de toque cresce para cima (ela encosta
    // no pe da tela, nao ha espaco embaixo) sem mudar o desenho.
    if (!document.getElementById('vo-dock-handle-hit')) {
      const st = document.createElement('style')
      st.id = 'vo-dock-handle-hit'
      st.textContent = '.vo-dock-handle::after{content:"";position:absolute;inset:-12px -6px}'
      document.head.appendChild(st)
    }
    document.body.appendChild(b)
  }

  const route = useRoute()
  if (typeof document !== 'undefined') marcar(route.path)
  const router = useRouter()
  router.afterEach((to) => marcar(to.path))
})
