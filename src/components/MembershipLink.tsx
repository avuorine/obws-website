'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { authClient } from '@/lib/auth-client'

export function MembershipLink({ className }: { className?: string }) {
  const t = useTranslations()
  const { data: session } = authClient.useSession()

  return (
    <Link href={session ? '/members' : '/membership'} className={className}>
      {session ? t('navigation.myPages') : t('landing.learnMore')}
    </Link>
  )
}
