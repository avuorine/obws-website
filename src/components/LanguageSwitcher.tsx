'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import styles from './navigation.module.css'

const locales = [
  { code: 'sv', name: 'Svenska' },
  { code: 'fi', name: 'Suomi' },
  { code: 'en', name: 'English' },
] as const

export function LanguageSwitcher({ onSelect }: { onSelect?: () => void }) {
  const currentLocale = useLocale()
  const router = useRouter()
  const t = useTranslations('common')
  const [isPending, startTransition] = useTransition()

  function switchLocale(locale: string) {
    onSelect?.()
    if (locale === currentLocale) return
    document.cookie = `locale=${locale};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`
    startTransition(() => router.refresh())
  }

  return (
    <div className={styles.languages} role="group" aria-label={t('language')}>
      {locales.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={name}
          aria-label={name}
          onClick={() => switchLocale(code)}
          disabled={isPending}
          aria-pressed={currentLocale === code}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
