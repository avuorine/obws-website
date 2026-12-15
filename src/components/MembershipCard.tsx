import Image from 'next/image'
import Link from 'next/link'
import { Maximize2, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { MembershipCardData } from '@/lib/membership'

function CardIdentity({ card }: { card: MembershipCardData }) {
  const t = useTranslations('membershipCard')
  const status = card.isHonorary
    ? t('statusHonorary')
    : card.isValid
      ? t('statusActive')
      : t('statusInactive')

  return (
    <div className="member-identity">
      <strong className="member-name" title={card.fullName} data-long={card.fullName.length > 24 || undefined}>
        {card.fullName}
      </strong>
      <p className="member-details">
        <span>
          {t('member')}
          {card.memberNumber != null && ` · #${card.memberNumber}`}
        </span>
        <span className={card.isValid ? '' : 'font-semibold text-amber-200'}>
          <span className="sr-only">{t('status')}: </span>
          {status}
        </span>
      </p>
    </div>
  )
}

export function CardShortcut({ card }: { card: MembershipCardData }) {
  const t = useTranslations('membershipCard')
  return (
    <Link href="/members/card" className="member-pass group">
      <div className="member-shortcut">
        <div className="flex items-start justify-between gap-4">
          <span className="font-semibold tracking-widest uppercase underline-offset-4 group-hover:underline">
            {t('title')}
          </span>
          <Image src="/ows_logo_small.png" alt="" width={88} height={88} className="member-seal" />
        </div>
        <CardIdentity card={card} />
      </div>
    </Link>
  )
}

interface MembershipCardProps {
  associationName: string
  card: MembershipCardData
  memberSinceValue: string
  qrDataUrl: string
}

export function MembershipCard({
  associationName,
  card,
  memberSinceValue,
  qrDataUrl,
}: MembershipCardProps) {
  const t = useTranslations('membershipCard')
  return (
    <div className="member-pass">
      <div className="member-card-face">
        <div className="member-association">
          <Image src="/ows_logo_small.png" alt="" width={88} height={88} className="member-seal" />
          <p title={associationName}>{associationName}</p>
        </div>
        <div className="flex min-w-0 flex-col justify-center">
          <CardIdentity card={card} />
          {memberSinceValue && (
            <p className="member-since">
              <span>{t('memberSince')}</span>
              <span>{memberSinceValue}</span>
            </p>
          )}
        </div>
        <button
          type="button"
          className="member-qr"
          popoverTarget="member-qr-large"
          aria-label={t('enlargeQr')}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="" className="size-full rounded-md" />
          <Maximize2 aria-hidden />
        </button>
      </div>
      <div id="member-qr-large" popover="auto" className="member-qr-large">
        <div className="px-4 pt-4 text-center">
          <p className="text-sm">{associationName}</p>
          <strong className="font-serif text-xl">{card.fullName}</strong>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrDataUrl} alt={t('qrHelp')} className="w-full" />
        <button
          type="button"
          className="flex min-h-12 w-full items-center justify-center gap-2 text-sm font-medium"
          popoverTarget="member-qr-large"
          popoverTargetAction="hide"
        >
          <X className="size-5" />
          {t('closeQr')}
        </button>
      </div>
    </div>
  )
}
