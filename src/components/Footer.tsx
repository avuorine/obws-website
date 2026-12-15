import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { CookieSettings } from './CookieConsent'
import styles from './navigation.module.css'

export function LegalLinks({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('common')
  return (
    <div className={styles.legal}>
      <Link href="/privacy" onNavigate={onNavigate}>
        {t('privacyPolicy')}
      </Link>
      <Link href="/terms" onNavigate={onNavigate}>
        {t('termsOfUse')}
      </Link>
      <CookieSettings onNavigate={onNavigate} />
    </div>
  )
}

export function Footer() {
  const t = useTranslations('common')
  return (
    <footer className={styles.footer}>
      <div>
        <span>{t('footer', { year: new Date().getFullYear() })}</span>
        <LegalLinks />
      </div>
    </footer>
  )
}
