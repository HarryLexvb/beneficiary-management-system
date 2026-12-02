// Cliente HTTP mínimo basado en Fetch API. Centraliza la URL base, el JSON y la
// interpretación de errores (ProblemDetails / ValidationProblemDetails de ASP.NET Core).

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5080').replace(/\/+$/, '')

/** Mensajes por campo (claves camelCase, p. ej. `documentNumber`) devueltos por la API. */
export type ServerFieldErrors = Record<string, string>

export class ApiError extends Error {
  /** null cuando no hubo respuesta (error de red). */
  readonly status: number | null
  readonly fieldErrors: ServerFieldErrors

  constructor(message: string, status: number | null, fieldErrors: ServerFieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }

  get isNetworkError(): boolean {
    return this.status === null
  }
}

const NETWORK_ERROR_MESSAGE =
  'No se pudo conectar con el servidor. Verifique que la API esté en ejecución e intente nuevamente.'

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
}

async function send(path: string, { method = 'GET', body }: RequestOptions): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    // fetch solo rechaza ante fallos de red (sin respuesta del servidor).
    throw new ApiError(NETWORK_ERROR_MESSAGE, null)
  }
  if (!response.ok) throw await toApiError(response)
  return response
}

/** Solicitud que devuelve JSON (200/201). */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await send(path, options)
  return (await response.json()) as T
}

/** Solicitud sin cuerpo de respuesta (204 No Content): no intenta parsear JSON. */
export async function apiRequestNoContent(path: string, options: RequestOptions = {}): Promise<void> {
  await send(path, options)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

// "$.birthDate" (binder de JSON) -> "birthDate"; "BirthDate" -> "birthDate".
function normalizeFieldKey(key: string): string {
  const name = key.replace(/^\$\.?/, '')
  return name.charAt(0).toLowerCase() + name.slice(1)
}

async function toApiError(response: Response): Promise<ApiError> {
  const problem: unknown = await response.json().catch(() => null)
  const fieldErrors: ServerFieldErrors = {}
  let message = `La solicitud falló (HTTP ${response.status}).`

  if (isRecord(problem)) {
    if (typeof problem.detail === 'string') message = problem.detail
    else if (typeof problem.title === 'string') message = problem.title

    if (isRecord(problem.errors)) {
      for (const [key, messages] of Object.entries(problem.errors)) {
        const first = Array.isArray(messages) ? messages.find((m) => typeof m === 'string') : undefined
        if (typeof first === 'string') fieldErrors[normalizeFieldKey(key)] = first
      }
    }
  }

  return new ApiError(message, response.status, fieldErrors)
}
