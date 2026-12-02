// Validación del formulario: funciones puras, sin React. Mejora la experiencia del usuario;
// la validación que garantiza la integridad es la del backend (mismas reglas y mensajes).
// Las reglas del documento (longitud y solo números) llegan desde la API: nunca se escriben por tipo o país.

export const MAX_NAME_LENGTH = 100

export type FormField = 'firstNames' | 'lastNames' | 'identityDocumentId' | 'documentNumber' | 'birthDate' | 'sex'

/** Orden de los campos en el formulario (para enfocar el primer error). */
export const FORM_FIELDS: readonly FormField[] = [
  'firstNames',
  'lastNames',
  'identityDocumentId',
  'documentNumber',
  'birthDate',
  'sex',
]

export type FieldErrors = Partial<Record<FormField, string>>

/** Todo es string porque así lo manejan los controles; el número de documento NUNCA es numérico. */
export interface FormValues {
  firstNames: string
  lastNames: string
  identityDocumentId: string
  documentNumber: string
  birthDate: string
  sex: string
}

/** Reglas del tipo de documento seleccionado, tal como las devuelve la API. */
export interface DocumentRules {
  length: number
  onlyNumbers: boolean
}

const REQUIRED = 'Este campo es obligatorio.'

/** Solo '0'-'9' ASCII (equivale a /^[0-9]+$/): \d y Number() aceptarían otros formatos. */
export function isAsciiDigits(value: string): boolean {
  return value.length > 0 && [...value].every((c) => c >= '0' && c <= '9')
}

/** Feedback del formato esperado, construido desde la configuración del catálogo. */
export function documentFormatHint(rules: DocumentRules): string {
  return `Ingrese exactamente ${rules.length} ${rules.onlyNumbers ? 'dígitos' : 'caracteres'}`
}

export function validateDocumentNumber(rawValue: string, rules: DocumentRules | null): string | undefined {
  const value = rawValue.trim()
  if (value === '') return REQUIRED
  if (rules === null) return undefined // sin tipo seleccionado: el error se muestra en el tipo
  if (value.length !== rules.length) return `${documentFormatHint(rules)}.`
  if (rules.onlyNumbers && !isAsciiDigits(value)) return `Ingrese solo dígitos (0-9), exactamente ${rules.length}.`
  return undefined
}

function validateName(rawValue: string, label: string): string | undefined {
  const value = rawValue.trim()
  if (value === '') return REQUIRED
  if (value.length > MAX_NAME_LENGTH) return `${label} no pueden superar los ${MAX_NAME_LENGTH} caracteres.`
  return undefined
}

/** Día calendario actual de Perú (YYYY-MM-DD): misma política que el backend. */
export function todayInPeru(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

function validateBirthDate(value: string, today: string): string | undefined {
  if (value === '') return REQUIRED
  if (!/^\d{4,6}-\d{2}-\d{2}$/.test(value)) return 'Ingrese una fecha válida.'
  // Las fechas ISO se comparan como texto: no hay conversión a Date ni zonas horarias.
  if (value > today) return 'La fecha de nacimiento no puede ser futura.'
  return undefined
}

export function validateBeneficiary(values: FormValues, rules: DocumentRules | null, today: string): FieldErrors {
  const errors: FieldErrors = {}

  const firstNames = validateName(values.firstNames, 'Los nombres')
  if (firstNames) errors.firstNames = firstNames

  const lastNames = validateName(values.lastNames, 'Los apellidos')
  if (lastNames) errors.lastNames = lastNames

  if (values.identityDocumentId === '') errors.identityDocumentId = 'Seleccione un tipo de documento.'

  const documentNumber = validateDocumentNumber(values.documentNumber, rules)
  if (documentNumber) errors.documentNumber = documentNumber

  const birthDate = validateBirthDate(values.birthDate, today)
  if (birthDate) errors.birthDate = birthDate

  if (values.sex === '') errors.sex = REQUIRED
  else if (values.sex !== 'M' && values.sex !== 'F') errors.sex = 'Seleccione Masculino o Femenino.'

  return errors
}
