import { useQuery } from '@tanstack/react-query'
import { getActiveIdentityDocuments } from '../services/identityDocumentService'

export const identityDocumentKeys = {
  all: ['identity-documents'] as const,
}

export function useIdentityDocuments() {
  return useQuery({
    queryKey: identityDocumentKeys.all,
    queryFn: getActiveIdentityDocuments,
  })
}
