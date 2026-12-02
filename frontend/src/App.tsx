import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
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
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Sistema de Gestión de Beneficiarios</h1>
            <p className="mt-1 text-sm text-slate-600">
              Registre, consulte, edite y elimine los beneficiarios del programa social.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice(null)
              setDialog({ kind: 'form', beneficiary: null })
            }}
            className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Nuevo beneficiario
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6">
        {notice && (
          <div
            role="status"
            className="flex items-start justify-between gap-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-900"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Cerrar mensaje"
              className="font-medium underline focus-visible:outline-2 focus-visible:outline-green-700"
            >
              Cerrar
            </button>
          </div>
        )}

        {beneficiaries.isPending && <LoadingState label="Cargando beneficiarios…" />}
        {beneficiaries.isError && (
          <ErrorState message={beneficiaries.error.message} onRetry={() => void beneficiaries.refetch()} />
        )}
        {beneficiaries.isSuccess && beneficiaries.data.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white">
            <EmptyState
              title="Aún no hay beneficiarios registrados."
              description='Use el botón "Nuevo beneficiario" para registrar el primero.'
            />
          </div>
        )}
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
