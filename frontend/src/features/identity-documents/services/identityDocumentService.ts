import { apiRequest } from '../../../lib/apiClient'
import type { IdentityDocument } from '../types/identityDocument'

export function getActiveIdentityDocuments(): Promise<IdentityDocument[]> {
  return apiRequest<IdentityDocument[]>('/api/identity-documents')
}
