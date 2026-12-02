import { apiRequest, apiRequestNoContent } from '../../../lib/apiClient'
import type { Beneficiary, BeneficiaryPayload } from '../types/beneficiary'

export function getBeneficiaries(): Promise<Beneficiary[]> {
  return apiRequest<Beneficiary[]>('/api/beneficiaries')
}

export function createBeneficiary(payload: BeneficiaryPayload): Promise<Beneficiary> {
  return apiRequest<Beneficiary>('/api/beneficiaries', { method: 'POST', body: payload })
}

export function updateBeneficiary(id: number, payload: BeneficiaryPayload): Promise<Beneficiary> {
  return apiRequest<Beneficiary>(`/api/beneficiaries/${id}`, { method: 'PUT', body: payload })
}

export function deleteBeneficiary(id: number): Promise<void> {
  return apiRequestNoContent(`/api/beneficiaries/${id}`, { method: 'DELETE' })
}
