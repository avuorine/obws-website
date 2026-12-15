'use client'

import PhoneInputWithCountry from 'react-phone-number-input/react-hook-form'
import flags from 'react-phone-number-input/flags'
import sv from 'react-phone-number-input/locale/sv'
import fi from 'react-phone-number-input/locale/fi'
import en from 'react-phone-number-input/locale/en'
import { useLocale } from 'next-intl'
import type { Control, FieldValues, Path } from 'react-hook-form'
import type { E164Number } from 'libphonenumber-js'
import 'react-phone-number-input/style.css'

type Props<T extends FieldValues> = {
  id?: string
  control: Control<T>
  name: Path<T>
  error?: boolean
}

export function PhoneInput<T extends FieldValues>({ control, name, error, id }: Props<T>) {
  const locale = useLocale()

  return (
    <PhoneInputWithCountry
      locales={locale}
      labels={locale === 'sv' ? sv : locale === 'fi' ? fi : en}
      flags={flags}
      id={id}
      aria-invalid={error}
      aria-describedby={error && id ? `${id}-error` : undefined}
      name={name}
      control={control}
      defaultCountry="FI"
      international
      countryCallingCodeEditable={false}
      className={`phone-input flex h-10 w-full rounded-lg border bg-transparent px-4 py-2 text-sm text-foreground outline-none transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring ${
        error ? 'border-destructive' : 'border-input'
      }`}
    />
  )
}

export type { E164Number }
