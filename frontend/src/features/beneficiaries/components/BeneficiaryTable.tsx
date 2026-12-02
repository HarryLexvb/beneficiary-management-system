import { CountryDot } from '../../../components/ui/CountryDot'
import { countryColor } from '../../../lib/countryColor'
import { identityDocumentLabel } from '../../identity-documents/types/identityDocument'
import { formatBirthDate, SEX_LABELS, type Beneficiary } from '../types/beneficiary'

interface BeneficiaryTableProps {
  beneficiaries: Beneficiary[]
  onEdit: (beneficiary: Beneficiary) => void
  onDelete: (beneficiary: Beneficiary) => void
}

const headerCell = 'whitespace-nowrap px-4 py-3 font-semibold'
const actionLink =
  'rounded px-2 py-1 text-sm font-semibold underline-offset-4 hover:underline'

export function BeneficiaryTable({ beneficiaries, onEdit, onDelete }: BeneficiaryTableProps) {
  return (
    <div className="overflow-x-auto border-y border-linea bg-superficie sm:rounded-lg sm:border">
      <table className="min-w-full text-left text-[0.9375rem]">
        <caption className="sr-only">Lista de beneficiarios registrados</caption>
        <thead className="border-b border-linea bg-papel/70 text-sm text-tenue">
          <tr>
            <th scope="col" className={headerCell}>Nombres</th>
            <th scope="col" className={headerCell}>Apellidos</th>
            <th scope="col" className={headerCell}>Tipo de documento</th>
            <th scope="col" className={headerCell}>País</th>
            <th scope="col" className={headerCell}>N.º de documento</th>
            <th scope="col" className={headerCell}>Fecha de nacimiento</th>
            <th scope="col" className={headerCell}>Sexo</th>
            <th scope="col" className={`${headerCell} sticky right-0 bg-[#f4f6f1] text-right`}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {beneficiaries.map((b, index) => (
            <tr
              key={b.id}
              className="fila-animada group border-b border-linea/70 last:border-b-0 hover:bg-fila-hover"
              style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
            >
              {/* La marca de color a la izquierda identifica el país del documento. */}
              <td
                className="px-4 py-3.5 font-display text-base font-semibold"
                style={{ boxShadow: `inset 4px 0 0 ${countryColor(b.country)}` }}
              >
                {b.firstNames}
              </td>
              <td className="px-4 py-3.5 font-display text-base font-semibold">{b.lastNames}</td>
              <td className="px-4 py-3.5">
                <span className="inline-flex items-center gap-2 whitespace-nowrap rounded border border-linea bg-white px-2 py-0.5 text-sm font-medium">
                  <CountryDot country={b.country} />
                  {identityDocumentLabel({ abbreviation: b.identityDocumentAbbreviation, country: b.country })}
                </span>
                {!b.isIdentityDocumentActive && (
                  <span className="ml-2 rounded bg-aviso-fondo px-1.5 py-0.5 text-xs font-medium text-aviso">inactivo</span>
                )}
              </td>
              <td className="px-4 py-3.5">{b.country}</td>
              <td className="px-4 py-3.5 font-semibold tabular-nums tracking-wide">{b.documentNumber}</td>
              <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">{formatBirthDate(b.birthDate)}</td>
              <td className="px-4 py-3.5">{SEX_LABELS[b.sex]}</td>
              <td className="sticky right-0 whitespace-nowrap bg-superficie px-4 py-3.5 text-right shadow-[-8px_0_8px_-8px_rgba(26,34,56,0.25)] group-hover:bg-fila-hover">
                <button
                  type="button"
                  onClick={() => onEdit(b)}
                  aria-label={`Editar a ${b.firstNames} ${b.lastNames}`}
                  className={`${actionLink} text-sello`}
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(b)}
                  aria-label={`Eliminar a ${b.firstNames} ${b.lastNames}`}
                  className={`${actionLink} text-error`}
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
