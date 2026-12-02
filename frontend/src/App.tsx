import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { primaryButton } from './components/ui/buttonStyles'
import { EmptyState, ErrorState, LoadingState } from './components/ui/States'
import { BeneficiaryFormDialog } from './features/beneficiaries/components/BeneficiaryFormDialog'
import { BeneficiaryTable } from './features/beneficiaries/components/BeneficiaryTable'
import { DeleteConfirmationDialog } from './features/beneficiaries/components/DeleteConfirmationDialog'
import { useBeneficiaries } from './features/beneficiaries/hooks/useBeneficiaries'
import type { Beneficiary } from './features/beneficiaries/types/beneficiary'
import { queryClient } from './lib/queryClient'

// Qué diálogo está abierto (estado local de la pantalla; los datos del servidor viven en TanStack Query).
type DialogState =
  | { kind: 'closed' }
  | { kind: 'form'; beneficiary: Beneficiary | null }
  | { kind: 'delete'; beneficiary: Beneficiary }

/** "3 beneficiarios en 2 países": resumen calculado con los datos que ya están en pantalla. */
function summarize(beneficiaries: Beneficiary[]): string {
  const countries = new Set(beneficiaries.map((b) => b.country)).size
  const people = beneficiaries.length === 1 ? '1 beneficiario' : `${beneficiaries.length} beneficiarios`
  const places = countries === 1 ? '1 país' : `${countries} países`
  return `${people} en ${places}`
}

function BeneficiariesPage() {
  const beneficiaries = useBeneficiaries()
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' })
  const [notice, setNotice] = useState<string | null>(null)

  const closeDialog = () => setDialog({ kind: 'closed' })
  const finish = (message: string) => {
    closeDialog()
    setNotice(message)
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-linea">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 pb-8 pt-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-[2.75rem]">
              Sistema de Gestión de Beneficiarios
            </h1>
            <p className="mt-3 max-w-xl text-lg text-tenue">
              Las personas del programa social y el documento de identidad de cada país.
            </p>
            {beneficiaries.isSuccess && beneficiaries.data.length > 0 && (
              <p className="mt-4 font-semibold">{summarize(beneficiaries.data)}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice(null)
              setDialog({ kind: 'form', beneficiary: null })
            }}
            className={`${primaryButton} shrink-0 px-5 py-3 text-base`}
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Nuevo beneficiario
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-0 py-8 sm:px-5">
        {notice && (
          <div
            role="status"
            className="mx-5 flex items-start justify-between gap-4 rounded-lg border-l-4 border-exito bg-exito-fondo px-4 py-3 font-medium text-exito sm:mx-0"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Cerrar mensaje"
              className="rounded font-semibold underline underline-offset-4"
            >
              Cerrar
            </button>
          </div>
        )}

        <div className="px-5 sm:px-0">
          {beneficiaries.isPending && <LoadingState label="Cargando beneficiarios…" skeleton />}
          {beneficiaries.isError && (
            <ErrorState message={beneficiaries.error.message} onRetry={() => void beneficiaries.refetch()} />
          )}
          {beneficiaries.isSuccess && beneficiaries.data.length === 0 && (
            <EmptyState
              title="Aún no hay beneficiarios registrados."
              description='Use el botón "Nuevo beneficiario" para registrar el primero.'
            />
          )}
        </div>
        {beneficiaries.isSuccess && beneficiaries.data.length > 0 && (
          <BeneficiaryTable
            beneficiaries={beneficiaries.data}
            onEdit={(beneficiary) => {
              setNotice(null)
              setDialog({ kind: 'form', beneficiary })
            }}
            onDelete={(beneficiary) => {
              setNotice(null)
              setDialog({ kind: 'delete', beneficiary })
            }}
          />
        )}
      </main>

      {dialog.kind === 'form' && (
        <BeneficiaryFormDialog beneficiary={dialog.beneficiary} onClose={closeDialog} onSaved={finish} />
      )}
      {dialog.kind === 'delete' && (
        <DeleteConfirmationDialog beneficiary={dialog.beneficiary} onClose={closeDialog} onDeleted={finish} />
      )}
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BeneficiariesPage />
    </QueryClientProvider>
  )
}
