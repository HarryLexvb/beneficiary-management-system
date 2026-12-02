// Estilos de botón compartidos: una sola definición para toda la aplicación.
const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60'

export const primaryButton = `${base} bg-sello text-white hover:bg-sello-oscuro`
export const secondaryButton = `${base} border-[1.5px] border-linea bg-white text-tinta hover:bg-papel`
export const dangerButton = `${base} bg-error text-white hover:bg-[#8f1e18]`
