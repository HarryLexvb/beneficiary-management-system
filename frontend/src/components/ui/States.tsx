import { secondaryButton } from './buttonStyles'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

/** Carga: texto accesible más filas "fantasma" con la forma de la tabla que llegará. */
export function LoadingState({ label = 'Cargando…', skeleton = false }: { label?: string; skeleton?: boolean }) {
  return (
    <div role="status" className="text-tenue">
      <p className="flex items-center gap-3 py-2">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-sello border-t-transparent motion-reduce:animate-none"
          aria-hidden="true"
        />
        {label}
      </p>
      {skeleton && (
        <div aria-hidden="true" className="mt-2 divide-y divide-linea/70 border-y border-linea bg-superficie">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-6 px-4 py-4 motion-safe:animate-pulse">
              <span className="h-3 w-1/6 rounded bg-linea" />
              <span className="h-3 w-1/4 rounded bg-linea" />
              <span className="h-3 w-1/6 rounded bg-linea" />
              <span className="hidden h-3 w-1/6 rounded bg-linea sm:block" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** Vacío: una ficha en blanco con borde punteado que invita a registrar. */
export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-linea px-6 py-14 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-sm text-tenue">{description}</p>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-lg border-l-4 border-error bg-error-fondo p-4 text-error">
      <p className="font-medium">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${secondaryButton} mt-3`}>
          Reintentar
        </button>
      )}
    </div>
  )
}
