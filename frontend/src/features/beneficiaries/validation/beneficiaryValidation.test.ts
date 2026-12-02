import { describe, expect, it } from 'vitest'
import {
  documentFormatHint,
  todayInPeru,
  validateBeneficiary,
  validateDocumentNumber,
  type DocumentRules,
  type FormValues,
} from './beneficiaryValidation'

const TODAY = '2026-12-02'
const dniPeru: DocumentRules = { length: 8, onlyNumbers: true }
const pasaporte: DocumentRules = { length: 9, onlyNumbers: false }

const validValues: FormValues = {
  firstNames: 'Juan Carlos',
  lastNames: 'Pérez García',
  identityDocumentId: '1',
  documentNumber: '01234567',
  birthDate: '1995-05-20',
  sex: 'M',
}

describe('campos obligatorios', () => {
  it('acepta un formulario válido', () => {
    expect(validateBeneficiary(validValues, dniPeru, TODAY)).toEqual({})
  })

  it('rechaza vacíos y solo espacios', () => {
    const errors = validateBeneficiary(
      { firstNames: '   ', lastNames: '', identityDocumentId: '', documentNumber: ' ', birthDate: '', sex: '' },
      null,
      TODAY,
    )
    expect(Object.keys(errors).sort()).toEqual(
      ['birthDate', 'documentNumber', 'firstNames', 'identityDocumentId', 'lastNames', 'sex'].sort(),
    )
  })

  it('limita nombres y apellidos a 100 caracteres', () => {
    expect(validateBeneficiary({ ...validValues, firstNames: 'a'.repeat(100) }, dniPeru, TODAY).firstNames).toBeUndefined()
    expect(validateBeneficiary({ ...validValues, firstNames: 'a'.repeat(101) }, dniPeru, TODAY).firstNames).toBeDefined()
    expect(validateBeneficiary({ ...validValues, lastNames: 'a'.repeat(101) }, dniPeru, TODAY).lastNames).toBeDefined()
  })
})

describe('número de documento dinámico', () => {
  it('valida la longitud exacta según el catálogo', () => {
    expect(validateDocumentNumber('1234567', dniPeru)).toBe('Ingrese exactamente 8 dígitos.')
    expect(validateDocumentNumber('123456789', dniPeru)).toBe('Ingrese exactamente 8 dígitos.')
    expect(validateDocumentNumber('12345678', dniPeru)).toBeUndefined()
  })

  it('con SoloNumeros rechaza letras, signos, espacios internos y dígitos Unicode', () => {
    for (const value of ['1234567A', '1234-567', '1234 567', '1234.567', '١٢٣٤٥٦٧٨']) {
      expect(validateDocumentNumber(value, dniPeru), value).toBeDefined()
    }
  })

  it('preserva los ceros iniciales (el valor es texto)', () => {
    expect(validateDocumentNumber('00000012', dniPeru)).toBeUndefined()
    expect(validateBeneficiary({ ...validValues, documentNumber: '00000012' }, dniPeru, TODAY).documentNumber).toBeUndefined()
  })

  it('sin SoloNumeros solo exige la longitud', () => {
    expect(validateDocumentNumber('AB1234567', pasaporte)).toBeUndefined()
    expect(validateDocumentNumber('A-1234-567', pasaporte)).toBeDefined() // 10 caracteres
    expect(validateDocumentNumber('AB123', pasaporte)).toBe('Ingrese exactamente 9 caracteres.')
  })

  it('al cambiar el tipo de documento se reevalúa el mismo valor', () => {
    expect(validateDocumentNumber('AB1234567', dniPeru)).toBeDefined()
    expect(validateDocumentNumber('AB1234567', pasaporte)).toBeUndefined()
  })

  it('se adapta si el catálogo cambia, sin tocar el código', () => {
    expect(validateDocumentNumber('1234567', { length: 7, onlyNumbers: true })).toBeUndefined()
  })

  it('el feedback se construye desde la configuración', () => {
    expect(documentFormatHint(dniPeru)).toBe('Ingrese exactamente 8 dígitos')
    expect(documentFormatHint(pasaporte)).toBe('Ingrese exactamente 9 caracteres')
  })
})

describe('fecha de nacimiento', () => {
  it('rechaza fechas futuras y acepta hoy', () => {
    expect(validateBeneficiary({ ...validValues, birthDate: '2026-12-03' }, dniPeru, TODAY).birthDate).toBeDefined()
    expect(validateBeneficiary({ ...validValues, birthDate: TODAY }, dniPeru, TODAY).birthDate).toBeUndefined()
  })

  it('todayInPeru usa el día calendario de Lima (UTC-5)', () => {
    expect(todayInPeru(new Date('2026-12-03T03:00:00Z'))).toBe('2026-12-02')
    expect(todayInPeru(new Date('2026-12-03T05:00:00Z'))).toBe('2026-12-03')
  })
})

describe('sexo', () => {
  it('solo acepta M o F', () => {
    expect(validateBeneficiary({ ...validValues, sex: 'F' }, dniPeru, TODAY).sex).toBeUndefined()
    expect(validateBeneficiary({ ...validValues, sex: 'X' }, dniPeru, TODAY).sex).toBeDefined()
    expect(validateBeneficiary({ ...validValues, sex: '' }, dniPeru, TODAY).sex).toBeDefined()
  })
})
