/** Tipo de documento del catálogo (contrato de GET /api/identity-documents). */
export interface IdentityDocument {
  id: number
  name: string
  abbreviation: string
  country: string
  /** Cantidad exacta de caracteres requeridos. */
  length: number
  onlyNumbers: boolean
  isActive: boolean
}

/** "DNI — Perú": el país distingue documentos que comparten abreviatura. */
export function identityDocumentLabel(document: { abbreviation: string; country: string }): string {
  return `${document.abbreviation} — ${document.country}`
}
