/**
 * Color estable para un país, derivado de su nombre (sin tabla de países escrita a mano):
 * un país nuevo del catálogo recibe su color automáticamente. Es un apoyo visual; el país
 * siempre aparece también como texto.
 */
export function countryColor(country: string): string {
  let hash = 0
  for (const character of country) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0
  }
  return `hsl(${hash % 360} 62% 40%)`
}
