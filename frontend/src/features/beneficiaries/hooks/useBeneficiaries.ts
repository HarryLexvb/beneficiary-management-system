import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createBeneficiary,
  deleteBeneficiary,
  getBeneficiaries,
  updateBeneficiary,
} from '../services/beneficiaryService'
import type { BeneficiaryPayload } from '../types/beneficiary'

export const beneficiaryKeys = {
  all: ['beneficiaries'] as const,
}

export function useBeneficiaries() {
  return useQuery({ queryKey: beneficiaryKeys.all, queryFn: getBeneficiaries })
}

// Tras cada mutación exitosa se invalida la lista: TanStack Query la vuelve a pedir al servidor,
// así la tabla nunca muestra una copia local desactualizada.
function useInvalidateBeneficiaries() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: beneficiaryKeys.all })
}

export function useCreateBeneficiary() {
  const invalidate = useInvalidateBeneficiaries()
  return useMutation({
    mutationFn: (payload: BeneficiaryPayload) => createBeneficiary(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateBeneficiary() {
  const invalidate = useInvalidateBeneficiaries()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: BeneficiaryPayload }) => updateBeneficiary(id, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteBeneficiary() {
  const invalidate = useInvalidateBeneficiaries()
  return useMutation({
    mutationFn: (id: number) => deleteBeneficiary(id),
    onSuccess: invalidate,
  })
}
