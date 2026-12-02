import { useState } from 'react'
import { Modal } from '../../../components/ui/Modal'
import { useDeleteBeneficiary } from '../hooks/useBeneficiaries'
import type { Beneficiary } from '../types/beneficiary'

interface DeleteConfirmationDialogProps {
  beneficiary: Beneficiary
  onClose: () => void
  onDeleted: (message: string) => void
}

export function DeleteConfirmationDialog({ beneficiary, onClose, onDeleted }: DeleteConfirmationDialogProps) {
  const deleteMutation = useDeleteBeneficiary()
  const [error, setError] = useState<string | null>(null)

  async function handleConfirm() {
    setError(null)
    try {
      await deleteMutation.mutateAsync(beneficiary.id)
      onDeleted('Beneficiario eliminado correctamente.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar el beneficiario.')
    }
  }

  return (
    <Modal title="Eliminar beneficiario" onClose={onClose}>
      <p className="text-slate-700">
        ¿Está seguro de que desea eliminar a{' '}
        <strong>
          {beneficiary.firstNames} {beneficiary.lastNames}
        </strong>
        ? Esta acción no se puede deshacer.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={deleteMutation.isPending}
          autoFocus
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={deleteMutation.isPending}
          className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {deleteMutation.isPending ? 'Eliminando…' : 'Eliminar'}
        </button>
      </div>
    </Modal>
  )
}
