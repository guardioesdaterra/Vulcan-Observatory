// Marca as rotas de ferramenta com a classe `tool-page` no <html>, que é o que
// faz o dock do site sair da frente e voltar pela borda de baixo (regras em
// assets/css/main.css). Antes só o ToolFrame fazia isso; Legendas, Leitor PDF,
// Juntar PDF e Rádio não usam ToolFrame e por isso ficavam com o dock sempre por
// cima do rodapé da ferramenta.
export default defineNuxtPlugin(() => {
  const rotas = [/^\/ferramentas(\/|$)/, /^\/editor(\/|$)/, /^\/dj(\/|$)/]
  const marcar = (p: string) => {
    const dentro = rotas.some((r) => r.test(p))
    document.documentElement.classList.toggle('tool-page', dentro)
    if (!dentro) document.documentElement.classList.remove('tool-dock-up')
  }
  const route = useRoute()
  marcar(route.path)
  const router = useRouter()
  router.afterEach((to) => marcar(to.path))

  // Sem ToolFrame não existe a alça dele: aqui o dock volta quando o dedo (ou o
  // ponteiro) chega no pé da tela, e sai quando sobe. Mesmos limites do ToolFrame.
  if (typeof window === 'undefined') return
  let sair = 0
  const por = (on: boolean) => document.documentElement.classList.toggle('tool-dock-up', on)
  const mover = (e: PointerEvent) => {
    if (!document.documentElement.classList.contains('tool-page')) return
    if (e.clientY >= window.innerHeight - 84) { clearTimeout(sair); por(true) }
    else if (e.clientY < window.innerHeight - 140) { clearTimeout(sair); sair = window.setTimeout(() => por(false), 120) }
  }
  window.addEventListener('pointermove', mover, { passive: true })
  window.addEventListener('touchstart', mover as unknown as EventListener, { passive: true })
})
