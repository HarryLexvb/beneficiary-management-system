import { useState } from 'react'
import { dangerButton, secondaryButton } from '../../../components/ui/buttonStyles'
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
    <Modal narrow title="Eliminar beneficiario" onClose={onClose}>
      <p className="text-center text-tenue">
        ¿Está seguro de que desea eliminar a{' '}
        <strong className="font-semibold text-tinta">
          {beneficiary.firstNames} {beneficiary.lastNames}
        </strong>
        ? Esta acción no se puede deshacer.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border-l-4 border-error bg-error-fondo p-3 text-sm font-medium text-error">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={deleteMutation.isPending}
          autoFocus
          className={secondaryButton}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={deleteMutation.isPending}
          className={dangerButton}
        >
          {deleteMutation.isPending ? 'Eliminando…' : 'Eliminar'}
        </button>
      </div>
    </Modal>
  )
}
