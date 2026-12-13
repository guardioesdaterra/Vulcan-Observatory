export default defineNuxtRouteMiddleware((to) => {
  // Only missing client page routes. HTTP responses and errors on matched pages are unchanged.
  if (import.meta.client && to.matched.length === 0 && to.path !== '/' &&
    to.path !== '/api' && !to.path.startsWith('/api/')) {
    return navigateTo('/')
  }
})
