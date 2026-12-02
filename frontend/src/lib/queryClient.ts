import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    // Sin reintentos automáticos: el usuario ve el error enseguida y puede pulsar "Reintentar".
    queries: { retry: false },
  },
})
