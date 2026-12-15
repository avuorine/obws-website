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
    <div className="min-w-0">
      <strong className="block font-serif text-[clamp(1.35rem,6cqw,2rem)] leading-tight font-semibold">
        {card.fullName}
      </strong>
      <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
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
    <Link href="/members/card" className="member-pass group block">
      <div className="mb-3 flex items-start justify-between gap-4">
        <span className="text-xs font-semibold tracking-widest uppercase underline-offset-4 group-hover:underline">
          {t('title')}
        </span>
        <Image src="/ows_logo_small.png" alt="" width={88} height={88} className="member-seal" />
      </div>
      <CardIdentity card={card} />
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
      <div className="flex items-center gap-4">
        <Image src="/ows_logo_small.png" alt="" width={88} height={88} className="member-seal" />
        <p className="font-serif text-[clamp(1.1rem,5.6cqw,1.9rem)] leading-[1.14] font-semibold tracking-tight">
          {associationName}
        </p>
      </div>
      <div className="mt-7 flex items-center justify-between gap-4">
        <CardIdentity card={card} />
        <button
          type="button"
          className="member-qr relative mb-3 shrink-0 rounded-md bg-white"
          popoverTarget="member-qr-large"
          aria-label={t('enlargeQr')}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="" className="size-full" />
          <Maximize2 className="absolute right-0 -bottom-6 size-4 text-primary-foreground" />
        </button>
      </div>
      {memberSinceValue && (
        <p className="mt-6 border-t border-current/30 pt-4 text-sm">
          {t('memberSince')} · {memberSinceValue}
        </p>
      )}
      <div id="member-qr-large" popover="auto" className="member-qr-large">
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
