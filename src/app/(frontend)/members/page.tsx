import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { CalendarDays, ReceiptText, Tags, UserRound } from 'lucide-react'
import { getMember } from '@/lib/auth-server'
import { db } from '@/db'
import { events, eventRegistrations } from '@/db/schema'
import { eq, and, gte } from 'drizzle-orm'
import { getCardData } from '@/lib/membership'
import { Button } from '@/components/ui/button'
import { CardShortcut } from '@/components/MembershipCard'
import { EventCard } from '@/components/EventCard'
import { WhatsAppCommunity } from '@/components/WhatsAppCommunity'

export default async function MembersDashboard() {
  const member = await getMember()
  if (!member) redirect('/login')

  const t = await getTranslations('membersDashboard')
  const tInvoices = await getTranslations('invoices')
  const tDiscounts = await getTranslations('discounts')
  const locale = await getLocale()

  const upcomingRegistrations = await db
    .select({
      eventId: events.id,
      title: events.titleLocales,
      date: events.date,
      status: eventRegistrations.status,
    })
    .from(eventRegistrations)
    .innerJoin(events, eq(events.id, eventRegistrations.eventId))
    .where(
      and(
        eq(eventRegistrations.userId, member.id),
        eq(eventRegistrations.status, 'registered'),
        gte(events.date, new Date()),
      ),
    )
    .orderBy(events.date)
    .limit(5)

  return (
    <div>
      <h1 className="mb-[var(--member-space)]">
        {t('welcome', { name: member.firstName || member.name })}
      </h1>

      <div className="member-columns member-overview">
        <CardShortcut card={getCardData(member)} />
        <div className="member-program">
          <section>
            <h2 className="mb-4">{t('upcomingEvents')}</h2>
            {upcomingRegistrations.length === 0 ? (
              <p className="text-muted-foreground">{t('noUpcomingEvents')}</p>
            ) : (
              <ul>
                {upcomingRegistrations.map((reg) => (
                  <li key={reg.eventId}>
                    <EventCard
                      id={reg.eventId}
                      titleLocales={reg.title}
                      date={reg.date}
                      userStatus={reg.status}
                      locale={locale}
                    />
                  </li>
                ))}
              </ul>
            )}
            <Button className="mt-5" asChild>
              <Link href="/members/events"><CalendarDays />{t('viewAllEvents')}</Link>
            </Button>
          </section>

          <section className="mt-[var(--member-space)] border-t border-border pt-[var(--member-space)]">
            <h2 className="mb-4">{t('quickLinks')}</h2>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link href="/members/profile"><UserRound />{t('viewProfile')}</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/members/invoices"><ReceiptText />{tInvoices('title')}</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/members/discounts"><Tags />{tDiscounts('title')}</Link>
              </Button>
            </div>
          </section>
        </div>
        <WhatsAppCommunity />
      </div>
    </div>
  )
}
