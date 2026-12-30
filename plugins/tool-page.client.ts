// Marca as rotas de ferramenta com a classe `tool-page` no <html>, que é o que
// faz o dock do site sair da frente e voltar pela alça (ver components/ToolFrame.vue).
// Antes só o ToolFrame fazia isso; Legendas, Leitor PDF, Juntar PDF e Rádio não usam
// ToolFrame e por isso ficavam com o dock sempre por cima do rodapé da ferramenta.
export default defineNuxtPlugin(() => {
  const rotas = [/^\/ferramentas(\/|$)/, /^\/editor(\/|$)/, /^\/dj(\/|$)/]
  const marcar = (p: string) => {
    const dentro = rotas.some((r) => r.test(p))
    document.documentElement.classList.toggle('tool-page', dentro)
  }
  const route = useRoute()
  marcar(route.path)
  const router = useRouter()
  router.afterEach((to) => marcar(to.path))
})
