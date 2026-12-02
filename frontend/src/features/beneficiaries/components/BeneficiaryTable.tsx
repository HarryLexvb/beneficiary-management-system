import { identityDocumentLabel } from '../../identity-documents/types/identityDocument'
import { formatBirthDate, SEX_LABELS, type Beneficiary } from '../types/beneficiary'

interface BeneficiaryTableProps {
  beneficiaries: Beneficiary[]
  onEdit: (beneficiary: Beneficiary) => void
  onDelete: (beneficiary: Beneficiary) => void
}

const actionButton =
  'rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'

export function BeneficiaryTable({ beneficiaries, onEdit, onDelete }: BeneficiaryTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <caption className="sr-only">Lista de beneficiarios registrados</caption>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
          <tr>
            <th scope="col" className="px-4 py-3">Nombres</th>
            <th scope="col" className="px-4 py-3">Apellidos</th>
            <th scope="col" className="px-4 py-3">Tipo de documento</th>
            <th scope="col" className="px-4 py-3">País</th>
            <th scope="col" className="px-4 py-3">N.º de documento</th>
            <th scope="col" className="px-4 py-3">Fecha de nacimiento</th>
            <th scope="col" className="px-4 py-3">Sexo</th>
            <th scope="col" className="sticky right-0 bg-slate-50 px-4 py-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">
          {beneficiaries.map((b) => (
            <tr key={b.id} className="group hover:bg-slate-50">
              <td className="px-4 py-3">{b.firstNames}</td>
              <td className="px-4 py-3">{b.lastNames}</td>
              <td className="px-4 py-3">
                {identityDocumentLabel({ abbreviation: b.identityDocumentAbbreviation, country: b.country })}
                {!b.isIdentityDocumentActive && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">inactivo</span>
                )}
              </td>
              <td className="px-4 py-3">{b.country}</td>
              <td className="px-4 py-3 font-mono">{b.documentNumber}</td>
              <td className="px-4 py-3">{formatBirthDate(b.birthDate)}</td>
              <td className="px-4 py-3">{SEX_LABELS[b.sex]}</td>
              <td className="sticky right-0 whitespace-nowrap bg-white px-4 py-3 text-right shadow-[-8px_0_8px_-8px_rgba(15,23,42,0.2)] group-hover:bg-slate-50">
                <button
                  type="button"
                  onClick={() => onEdit(b)}
                  aria-label={`Editar a ${b.firstNames} ${b.lastNames}`}
                  className={`${actionButton} text-blue-700 hover:bg-blue-50`}
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(b)}
                  aria-label={`Eliminar a ${b.firstNames} ${b.lastNames}`}
                  className={`${actionButton} text-red-700 hover:bg-red-50`}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
