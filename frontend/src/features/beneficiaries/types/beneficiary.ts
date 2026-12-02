/** Beneficiario tal como lo devuelve la API. `birthDate` es ISO (YYYY-MM-DD). */
export interface Beneficiary {
  id: number
  firstNames: string
  lastNames: string
  identityDocumentId: number
  identityDocumentName: string
  identityDocumentAbbreviation: string
  country: string
  isIdentityDocumentActive: boolean
  documentNumber: string
  birthDate: string
  sex: 'M' | 'F'
}

/** Cuerpo de POST/PUT. El Id nunca se envía en el cuerpo. */
export interface BeneficiaryPayload {
  firstNames: string
  lastNames: string
  identityDocumentId: number
  documentNumber: string
  birthDate: string
  sex: 'M' | 'F'
}

export const SEX_LABELS: Record<Beneficiary['sex'], string> = {
  M: 'Masculino',
  F: 'Femenino',
}

/** "2026-12-02" -> "02/12/2026" sin pasar por Date (evita desfases de zona horaria). */
export function formatBirthDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return year && month && day ? `${day}/${month}/${year}` : iso
}
