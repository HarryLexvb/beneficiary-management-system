import { countryColor } from '../../lib/countryColor'

export function CountryDot({ country }: { country: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: countryColor(country) }}
    />
  )
}
