'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog'

function ConsentChoices({ close }: { close: () => void }) {
  const t = useTranslations('cookies')
  function choose(consented: boolean) {
    const expires = new Date(Date.now() + 3650 * 864e5).toUTCString()
    document.cookie = `cookieConsent=${consented};expires=${expires};path=/;SameSite=Lax`
    window.dispatchEvent(new Event('cookieConsentChange'))
    close()
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button className="min-h-11" onClick={() => choose(true)}>
        {t('accept')}
      </Button>
      <Button className="min-h-11" variant="outline" onClick={() => choose(false)}>
        {t('decline')}
      </Button>
    </div>
  )
}

export function CookieSettings({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations()
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>{t('navigation.cookies')}</DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('cookies.title')}</DialogTitle>
        <DialogDescription>
          {t('cookies.description')}{' '}
          <Link
            href="/privacy"
            className="underline"
            onNavigate={() => {
              setOpen(false)
              onNavigate?.()
            }}
          >
            {t('cookies.learnMore')}
          </Link>
        </DialogDescription>
        <ConsentChoices close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

export function CookieConsent() {
  const t = useTranslations('cookies')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const check = () => setVisible(!/(?:^|; )cookieConsent=/.test(document.cookie))
    check()
    window.addEventListener('cookieConsentChange', check)
    return () => window.removeEventListener('cookieConsentChange', check)
  }, [])

  if (!visible) return null

  return (
    <aside
      aria-label={t('title')}
      className="border-t border-border bg-card px-(--gutter) py-4"
    >
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-sm font-medium">{t('title')}</p>
          <p className="text-sm text-muted-foreground">
            {t('description')}{' '}
            <Link href="/privacy" className="underline hover:text-foreground">
              {t('learnMore')}
            </Link>
          </p>
        </div>
        <ConsentChoices close={() => setVisible(false)} />
      </div>
    </aside>
  )
}
