// Public image URL that respects the site base path.
export const useImg = () => { const b = useRuntimeConfig().app.baseURL; return (n: string) => `${b}img/${n}.webp` }
