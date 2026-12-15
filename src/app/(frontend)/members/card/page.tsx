import { redirect } from 'next/navigation'
import { getTranslations, getLocale } from 'next-intl/server'
import QRCode from 'qrcode'
import { getMember } from '@/lib/auth-server'
import { getCardData } from '@/lib/membership'
import { signMemberToken } from '@/lib/membership-token'
import { getSettings } from '@/lib/settings'
import { formatDate } from '@/lib/format-date'
import { MembershipCard } from '@/components/MembershipCard'
import { WalletButtons } from '@/components/WalletButtons'

export default async function MembershipCardPage() {
  const member = await getMember()
  if (!member) redirect('/login')

  const t = await getTranslations('membershipCard')
  const locale = await getLocale()

  const card = getCardData(member)
  const settings = await getSettings()

  const token = signMemberToken({
    memberId: card.memberId,
    memberNumber: card.memberNumber,
  })
  // Keep the four-module quiet zone at both the card and expanded sizes.
  const qrDataUrl = await QRCode.toDataURL(token, { margin: 4, scale: 8 })

  return (
    <div>
      <h1 className="mb-[var(--member-space)]">{t('title')}</h1>
      <div className="member-columns">
        <MembershipCard
          associationName={settings.name}
          card={card}
          memberSinceValue={card.memberSince ? formatDate(card.memberSince, locale) : ''}
          qrDataUrl={qrDataUrl}
        />
        <section>
          <h2>Wallet</h2>
          {!card.isValid && (
            <p className="mt-4 rounded-md border border-amber/40 bg-amber/10 p-3 text-sm text-whisky-light">
              {t('inactiveNotice')}
            </p>
          )}
          <p className="my-5 max-w-md text-muted-foreground">{t('qrHelp')}</p>
          <WalletButtons appleLabel={t('addToApple')} googleLabel={t('addToGoogle')} />
        </section>
      </div>
    </div>
  )
}
