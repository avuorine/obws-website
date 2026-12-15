import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { getLocalized } from '@/lib/localize'
import { formatDate, formatTime } from '@/lib/format-date'
import { getDatePartsInTz } from '@/lib/timezone'
import type { LocalizedText } from '@/db/schema'

interface EventCardProps {
  id: string
  titleLocales: LocalizedText
  summaryLocales?: LocalizedText | null
  date: Date
  categoryName?: string
  capacity?: number | null
  registrationCount?: number | null
  locale: string
  userStatus?: string | null
}

export function EventCard({
  id,
  titleLocales,
  summaryLocales,
  date,
  categoryName,
  capacity,
  registrationCount,
  locale,
  userStatus,
}: EventCardProps) {
  const t = useTranslations('events')
  const spotsLeft = capacity ? capacity - (registrationCount ?? 0) : null
  const { day, year } = getDatePartsInTz(date)
  const status = userStatus === 'registered' || userStatus === 'waitlisted'
    ? t(userStatus)
    : spotsLeft == null
      ? null
      : spotsLeft > 0
        ? t('spotsLeft', { count: spotsLeft })
        : t('full')

  return (
    <Link href={`/members/events/${id}`} className="member-event group">
      <time dateTime={date.toISOString()} className="text-center text-xs font-semibold tracking-wide text-brand uppercase">
        <span className="block font-serif text-3xl leading-tight lining-nums">{day}</span>
        {formatDate(date, locale, { month: 'short' }).replace('.', '')}
      </time>
      <div>
        <h3 className="font-serif text-xl leading-tight font-semibold underline-offset-4 group-hover:underline">
          {getLocalized(titleLocales, locale)}
        </h3>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {formatDate(date, locale, { weekday: 'long' })} {formatTime(date, locale)} · {year}
          {categoryName && ` · ${categoryName}`}
        </p>
        {summaryLocales && <p className="mt-2 text-sm">{getLocalized(summaryLocales, locale)}</p>}
      </div>
      {status && (
        <span className="member-event-status flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <span className={`size-2 shrink-0 rounded-full ${userStatus === 'registered' ? 'bg-green-700' : 'bg-brand'}`} />
          {status}
        </span>
      )}
    </Link>
  )
}
