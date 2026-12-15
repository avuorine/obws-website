'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Home, LogOut, Settings, UserRound } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import type { NavigationArea } from './navigation'
import styles from './navigation.module.css'

export function LogoutButton() {
  const t = useTranslations()
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)
  const [failed, setFailed] = useState(false)

  async function logout() {
    setFailed(false)
    setLeaving(true)
    try {
      const result = await authClient.signOut()
      if (result.error) {
        setFailed(true)
        return
      }
      router.replace('/')
      router.refresh()
    } catch {
      setFailed(true)
    } finally {
      setLeaving(false)
    }
  }

  return (
    <div className={styles.logout}>
      <button type="button" onClick={logout} disabled={leaving}>
        <LogOut size={16} aria-hidden />
        {t('common.logout')}
      </button>
      {failed && <span role="alert">{t('navigation.logoutError')}</span>}
    </div>
  )
}

export function HeaderAuth({
  area,
  isAdmin,
  closeDrawer,
}: {
  area: NavigationArea
  isAdmin: boolean
  closeDrawer?: () => void
}) {
  const t = useTranslations()
  return (
    <div className={styles.sessionLinks}>
      {area !== 'public' && (
        <Link href="/" onNavigate={closeDrawer}>
          <Home size={16} aria-hidden />
          {t('navigation.publicSite')}
        </Link>
      )}
      {area !== 'member' && (
        <Link href="/members" onNavigate={closeDrawer}>
          <UserRound size={16} aria-hidden />
          {t('navigation.myPages')}
        </Link>
      )}
      {isAdmin && area !== 'admin' && (
        <Link href="/members/admin" onNavigate={closeDrawer}>
          <Settings size={16} aria-hidden />
          {t('admin.title')}
        </Link>
      )}
      {!closeDrawer && <LogoutButton />}
    </div>
  )
}
