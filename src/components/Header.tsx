'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { CreditCard, Menu, X } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { HeaderAuth, LogoutButton } from './HeaderAuth'
import { LanguageSwitcher } from './LanguageSwitcher'
import { LegalLinks } from './Footer'
import { Navigation, SectionLinks } from './MembersNav'
import { navigationArea, type NavigationArea, type NavigationRole } from './navigation'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet'
import styles from './navigation.module.css'

interface MenuProps {
  area: NavigationArea
  role: NavigationRole
}

function MobileMenu({ area, role }: MenuProps) {
  const t = useTranslations()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const signedIn = role === 'member' || role === 'admin'

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 920px)')
    const handleChange = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener('change', handleChange)
    return () => desktop.removeEventListener('change', handleChange)
  }, [open])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={styles.menuButton}>
        <Menu size={20} aria-hidden />
        {t('common.menu')}
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        className={styles.drawer}
      >
        <div className={styles.drawerHeading}>
          <SheetTitle className={styles.drawerTitle}>{t('common.menu')}</SheetTitle>
          <SheetClose aria-label={t('navigation.closeMenu')}>
            <X size={24} aria-hidden />
          </SheetClose>
        </div>
        <div className={styles.drawerBody}>
          {signedIn && <HeaderAuth area={area} isAdmin={role === 'admin'} closeDrawer={close} />}
          <Navigation area={area} closeDrawer={close} />
          {role === 'guest' && (
            <Link href="/login" className={styles.login} onNavigate={close}>
              {t('common.login')}
            </Link>
          )}
          <div className={styles.drawerLanguages}>
            {t('common.language')}
            <LanguageSwitcher onSelect={close} />
          </div>
          <LegalLinks onNavigate={close} />
          {signedIn && <LogoutButton />}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function Header() {
  const t = useTranslations()
  const path = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const role: NavigationRole = session
    ? session.user.role === 'admin'
      ? 'admin'
      : 'member'
    : isPending
      ? 'pending'
      : 'guest'
  const area = navigationArea(path, role)
  const signedIn = role === 'member' || role === 'admin'
  const shortcut = area === 'member' && path !== '/members/card'

  return (
    <>
      <a href="#main" className={styles.skip}>
        {t('navigation.skip')}
      </a>
      <header className={styles.header}>
        {area && signedIn && (
          <div className={styles.session}>
            {area !== 'public' && (
              <strong>{area === 'admin' ? t('admin.title') : t('navigation.myPages')}</strong>
            )}
            <HeaderAuth area={area} isAdmin={role === 'admin'} />
          </div>
        )}
        <div className={styles.row}>
          <Link
            href="/"
            className={styles.brand}
            aria-label={t('common.home') + ' · ' + t('landing.associationName')}
          >
            <Image src="/ows_logo_small.png" alt="" width={46} height={46} priority />
            <span>
              Österbottens
              <br />
              Whiskysällskap
            </span>
          </Link>
          {area && <Navigation key={path} area={area} />}
          <div className={styles.actions}>
            <LanguageSwitcher />
            {area && role === 'guest' && (
              <Link
                href="/login"
                className={styles.login}
                aria-current={path === '/login' ? 'page' : undefined}
              >
                {t('common.login')}
              </Link>
            )}
            {signedIn &&
              (shortcut ? (
                <Link
                  href="/members/card"
                  className={styles.quick}
                  aria-label={t('membershipCard.title')}
                >
                  <CreditCard size={18} aria-hidden />
                  {t('navigation.card')}
                </Link>
              ) : (
                <Link href="/members" className={styles.quick}>
                  {t('membershipCard.member')}
                </Link>
              ))}
            {area && <MobileMenu key={path} area={area} role={role} />}
          </div>
        </div>
      </header>
      {area && <SectionLinks area={area} />}
    </>
  )
}
