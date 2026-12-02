import { useState, type ChangeEvent, type ReactNode, type SyntheticEvent } from 'react'
import { ApiError } from '../../../lib/apiClient'
import { primaryButton } from '../../../components/ui/buttonStyles'
import { CountryDot } from '../../../components/ui/CountryDot'
import { identityDocumentLabel, type IdentityDocument } from '../../identity-documents/types/identityDocument'
import { SEX_LABELS, type Beneficiary, type BeneficiaryPayload } from '../types/beneficiary'
import {
  documentFormatHint,
  FORM_FIELDS,
  todayInPeru,
  validateBeneficiary,
  type FieldErrors,
  type FormField,
  type FormValues,
} from '../validation/beneficiaryValidation'

interface BeneficiaryFormProps {
  /** null = crear; con valor = editar. */
  beneficiary: Beneficiary | null
  /** Solo documentos activos (los obtiene el diálogo desde la API). */
  documents: IdentityDocument[]
  /** Debe lanzar el error si el servidor rechaza la operación; el formulario lo muestra. */
  onSubmit: (payload: BeneficiaryPayload) => Promise<void>
  onCancel: () => void
}

const inputClass =
  'mt-1.5 block h-11 w-full rounded-xl border-[1.5px] border-transparent bg-papel px-4 text-base text-tinta transition-colors focus:bg-white aria-[invalid=true]:border-error aria-[invalid=true]:bg-error-fondo/50'

function initialValues(beneficiary: Beneficiary | null): FormValues {
  if (!beneficiary) {
    return { firstNames: '', lastNames: '', identityDocumentId: '', documentNumber: '', birthDate: '', sex: '' }
  }
  return {
    firstNames: beneficiary.firstNames,
    lastNames: beneficiary.lastNames,
    // Si su documento está inactivo no aparece en el selector: se deja vacío para obligar a elegir uno activo.
    identityDocumentId: beneficiary.isIdentityDocumentActive ? String(beneficiary.identityDocumentId) : '',
    documentNumber: beneficiary.documentNumber,
    birthDate: beneficiary.birthDate,
    sex: beneficiary.sex,
  }
}

export function BeneficiaryForm({ beneficiary, documents, onSubmit, onCancel }: BeneficiaryFormProps) {
  const [values, setValues] = useState<FormValues>(() => initialValues(beneficiary))
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const selectedDocument = documents.find((d) => String(d.id) === values.identityDocumentId) ?? null
  // Se recalcula en cada render: al cambiar el tipo de documento, el número se reevalúa de inmediato.
  const clientErrors = validateBeneficiary(values, selectedDocument, todayInPeru())
  const hasInactiveDocument = beneficiary !== null && !beneficiary.isIdentityDocumentActive

  function errorFor(field: FormField): string | undefined {
    return serverErrors[field] ?? (submitted || touched[field] ? clientErrors[field] : undefined)
  }

  function setField(field: FormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    // Un error del servidor deja de ser válido en cuanto el usuario edita ese campo
    // (o cambia el tipo de documento, que también afecta al número).
    setServerErrors((current) => {
      const next = { ...current }
      delete next[field]
      if (field === 'identityDocumentId') delete next.documentNumber
      return next
    })
    setFormError(null)
  }

  const onText = (field: FormField) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setField(field, event.target.value)
  const onBlur = (field: FormField) => () => setTouched((current) => ({ ...current, [field]: true }))

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setSubmitted(true)

    const firstInvalid = FORM_FIELDS.find((field) => clientErrors[field])
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus()
      return
    }

    setIsSaving(true)
    setFormError(null)
    try {
      await onSubmit({
        firstNames: values.firstNames.trim(),
        lastNames: values.lastNames.trim(),
        identityDocumentId: Number(values.identityDocumentId),
        documentNumber: values.documentNumber.trim(),
        birthDate: values.birthDate,
        sex: values.sex === 'F' ? 'F' : 'M',
      })
    } catch (error) {
      // Los datos escritos se conservan: solo se muestran los mensajes del servidor.
      if (error instanceof ApiError) {
        const fields: FieldErrors = {}
        for (const field of FORM_FIELDS) {
          const message = error.fieldErrors[field]
          if (message) fields[field] = message
        }
        setServerErrors(fields)
        const firstWithError = FORM_FIELDS.find((field) => fields[field])
        if (firstWithError) document.getElementById(`field-${firstWithError}`)?.focus()
        else setFormError(error.message)
      } else {
        setFormError('Ocurrió un error inesperado. Intente nuevamente.')
      }
      setIsSaving(false)
    }
    // En éxito el diálogo se cierra y el formulario se desmonta; no hace falta restablecer isSaving.
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="-mx-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-1">
        {hasInactiveDocument && (
          <p role="status" className="rounded-lg border-l-4 border-aviso bg-aviso-fondo p-3 text-sm text-aviso">
            El documento actual de este beneficiario ({beneficiary.identityDocumentAbbreviation} — {beneficiary.country})
            está inactivo. Seleccione un documento activo antes de guardar.
          </p>
        )}

        <Field id="field-firstNames" label="Nombres" error={errorFor('firstNames')}>
          <input
            id="field-firstNames"
            type="text"
            autoComplete="off"
            value={values.firstNames}
            onChange={onText('firstNames')}
            onBlur={onBlur('firstNames')}
            aria-invalid={errorFor('firstNames') ? true : undefined}
            aria-describedby="error-firstNames"
            className={inputClass}
          />
        </Field>

        <Field id="field-lastNames" label="Apellidos" error={errorFor('lastNames')}>
          <input
            id="field-lastNames"
            type="text"
            autoComplete="off"
            value={values.lastNames}
            onChange={onText('lastNames')}
            onBlur={onBlur('lastNames')}
            aria-invalid={errorFor('lastNames') ? true : undefined}
            aria-describedby="error-lastNames"
            className={inputClass}
          />
        </Field>

        <Field id="field-identityDocumentId" label="Tipo de documento" error={errorFor('identityDocumentId')}>
          <select
            id="field-identityDocumentId"
            value={values.identityDocumentId}
            onChange={onText('identityDocumentId')}
            onBlur={onBlur('identityDocumentId')}
            aria-invalid={errorFor('identityDocumentId') ? true : undefined}
            aria-describedby="error-identityDocumentId"
            className={inputClass}
          >
            <option value="">Seleccione un tipo de documento</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {identityDocumentLabel(d)}
              </option>
            ))}
          </select>
          {selectedDocument && (
            <p className="mt-2 flex items-center gap-2 text-sm text-tenue">
              <CountryDot country={selectedDocument.country} />
              {selectedDocument.name}
            </p>
          )}
        </Field>

        <Field id="field-documentNumber" label="Número de documento" error={errorFor('documentNumber')}>
          <input
            id="field-documentNumber"
            // type="text" a propósito: un input numérico perdería los ceros iniciales.
            type="text"
            inputMode={selectedDocument?.onlyNumbers ? 'numeric' : 'text'}
            autoComplete="off"
            value={values.documentNumber}
            onChange={onText('documentNumber')}
            onBlur={onBlur('documentNumber')}
            aria-invalid={errorFor('documentNumber') ? true : undefined}
            aria-describedby="hint-documentNumber error-documentNumber"
            className={`${inputClass} font-mono`}
          />
          <p id="hint-documentNumber" className="mt-2 text-sm text-tenue">
            {selectedDocument ? documentFormatHint(selectedDocument) : 'Seleccione primero el tipo de documento.'}
          </p>
          {selectedDocument && (
            <LengthGuide length={selectedDocument.length} current={values.documentNumber.trim().length} />
          )}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
        <Field id="field-birthDate" label="Fecha de nacimiento" error={errorFor('birthDate')}>
          <input
            id="field-birthDate"
            type="date"
            max={todayInPeru()}
            value={values.birthDate}
            onChange={onText('birthDate')}
            onBlur={onBlur('birthDate')}
            aria-invalid={errorFor('birthDate') ? true : undefined}
            aria-describedby="error-birthDate"
            className={inputClass}
          />
        </Field>

        <Field id="field-sex" label="Sexo" error={errorFor('sex')}>
          <select
            id="field-sex"
            value={values.sex}
            onChange={onText('sex')}
            onBlur={onBlur('sex')}
            aria-invalid={errorFor('sex') ? true : undefined}
            aria-describedby="error-sex"
            className={inputClass}
          >
            <option value="">Seleccione</option>
            <option value="M">{SEX_LABELS.M}</option>
            <option value="F">{SEX_LABELS.F}</option>
          </select>
        </Field>
        </div>

        {formError && (
          <p role="alert" className="rounded-lg border-l-4 border-error bg-error-fondo p-3 text-sm font-medium text-error">
            {formError}
          </p>
        )}

      </div>

      <div className="mt-4 flex flex-col gap-1">
        <button type="submit" disabled={isSaving} className={`${primaryButton} w-full py-3.5 text-base`}>
          {isSaving ? 'Guardando…' : beneficiary ? 'Guardar cambios' : 'Registrar beneficiario'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-full py-2.5 text-[15px] font-medium text-sello underline-offset-4 hover:underline disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

interface FieldProps {
  id: string
  label: string
  error: string | undefined
  children: ReactNode
}

function Field({ id, label, error, children }: FieldProps) {
  const name = id.replace('field-', '')
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-medium text-tenue">
        {label}
      </label>
      {children}
      <p id={`error-${name}`} role={error ? 'alert' : undefined} className="mt-1.5 text-sm font-medium text-error">
        {error}
      </p>
    </div>
  )
}

/**
 * Guía visual de la longitud exigida por el tipo de documento: una barra por carácter que se llena
 * al escribir. La longitud viene del catálogo; el mensaje accesible es el texto de ayuda de arriba.
 */
function LengthGuide({ length, current }: { length: number; current: number }) {
  const filled = Math.min(current, length)
  const exceeded = current > length
  return (
    <div aria-hidden="true" className="mt-2 flex items-center gap-3">
      <div className="flex flex-1 gap-1">
        {Array.from({ length }, (_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-150 ${
              exceeded ? 'bg-error' : index < filled ? 'bg-sello' : 'bg-linea'
            }`}
          />
        ))}
      </div>
      <span className={`text-xs font-medium tabular-nums ${exceeded ? 'text-error' : 'text-tenue'}`}>
        {current} de {length}
      </span>
    </div>
  )
}
