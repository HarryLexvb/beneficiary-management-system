import { secondaryButton } from '../../../components/ui/buttonStyles'
import { Modal } from '../../../components/ui/Modal'
import { ErrorState, LoadingState } from '../../../components/ui/States'
import { useIdentityDocuments } from '../../identity-documents/hooks/useIdentityDocuments'
import { useCreateBeneficiary, useUpdateBeneficiary } from '../hooks/useBeneficiaries'
import type { Beneficiary, BeneficiaryPayload } from '../types/beneficiary'
import { BeneficiaryForm } from './BeneficiaryForm'

interface BeneficiaryFormDialogProps {
  /** null = crear; con valor = editar. */
  beneficiary: Beneficiary | null
  onClose: () => void
  onSaved: (message: string) => void
}

export function BeneficiaryFormDialog({ beneficiary, onClose, onSaved }: BeneficiaryFormDialogProps) {
  const documents = useIdentityDocuments()
  const create = useCreateBeneficiary()
  const update = useUpdateBeneficiary()

  async function handleSubmit(payload: BeneficiaryPayload) {
    if (beneficiary) {
      await update.mutateAsync({ id: beneficiary.id, payload })
      onSaved('Beneficiario actualizado correctamente.')
    } else {
      await create.mutateAsync(payload)
      onSaved('Beneficiario registrado correctamente.')
    }
  }

  return (
    <Modal variant="panel" title={beneficiary ? 'Editar beneficiario' : 'Nuevo beneficiario'} onClose={onClose}>
      {documents.isPending && <LoadingState label="Cargando tipos de documento…" />}
      {documents.isError && (
        <>
          <ErrorState message={documents.error.message} onRetry={() => void documents.refetch()} />
          <div className="mt-4 flex justify-end">
            <button type="button" onClick={onClose} className={secondaryButton}>
              Cerrar
            </button>
          </div>
        </>
      )}
      {documents.isSuccess && (
        <BeneficiaryForm beneficiary={beneficiary} documents={documents.data} onSubmit={handleSubmit} onCancel={onClose} />
      )}
    </Modal>
  )
}
