import Link from 'next/link'
import { getTranslations, getLocale } from 'next-intl/server'
import { db } from '@/db'
import { user, events, invoices, feePeriods, memberFees, bankTransactions } from '@/db/schema'
import { sql, eq, lt, and, inArray, desc } from 'drizzle-orm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UserPlus, Calendar, Mail } from 'lucide-react'
import { formatDate } from '@/lib/format-date'
import { requireAdmin } from '@/lib/admin-guard'
import { currentConnection } from '@/lib/bank-connection'
import { Alert } from '@/components/ui/alert'

export default async function AdminDashboardPage() {
  await requireAdmin()
  const t = await getTranslations('admin')
  const locale = await getLocale()

  const startOfYear = new Date(new Date().getFullYear(), 0, 1)

  const [
    [{ activeCount }],
    [{ newThisYear }],
    [{ upcomingCount }],
    [{ unpaidCount, unpaidSum }],
    [{ overdueCount, overdueSum }],
    latestPeriod,
    recentInvoicesList,
    recentMembersList,
  ] = await Promise.all([
    db
      .select({ activeCount: sql<number>`count(*)::int` })
      .from(user)
      .where(eq(user.status, 'active')),
    db
      .select({ newThisYear: sql<number>`count(*)::int` })
      .from(user)
      .where(
        sql`${user.memberSince} >= ${startOfYear} AND ${user.status} IN ('active', 'honorary')`,
      ),
    db
      .select({ upcomingCount: sql<number>`count(*)::int` })
      .from(events)
      .where(
        sql`${events.status} = 'published' AND ${events.date} >= now()`,
      ),
    db
      .select({
        unpaidCount: sql<number>`count(*)::int`,
        unpaidSum: sql<string>`coalesce(sum(${invoices.amount} - ${invoices.paidAmount}), 0)`,
      })
      .from(invoices)
      .where(eq(invoices.status, 'sent')),
    db
      .select({
        overdueCount: sql<number>`count(*)::int`,
        overdueSum: sql<string>`coalesce(sum(${invoices.amount} - ${invoices.paidAmount}), 0)`,
      })
      .from(invoices)
      .where(and(eq(invoices.status, 'sent'), lt(invoices.dueDate, sql`now()`))),
    // Latest fee period with stats
    db
      .select()
      .from(feePeriods)
      .orderBy(desc(feePeriods.startDate))
      .limit(1)
      .then((r) => r[0] ?? null),
    // Recent invoices
    db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        recipientName: invoices.recipientName,
        amount: invoices.amount,
        sentAt: invoices.sentAt,
      })
      .from(invoices)
      .where(eq(invoices.status, 'sent'))
      .orderBy(desc(invoices.sentAt))
      .limit(5),
    // Recent members
    db
      .select({
        id: user.id,
        name: user.name,
        memberNumber: user.memberNumber,
        memberSince: user.memberSince,
      })
      .from(user)
      .where(inArray(user.status, ['active', 'honorary']))
      .orderBy(desc(user.memberSince))
      .limit(5),
  ])

  // Fee period progress
  let periodStats: { id: string; name: string; paid: number; total: number } | null = null
  if (latestPeriod) {
    const [{ total, paid }] = await db
      .select({
        total: sql<number>`count(*)::int`,
        paid: sql<number>`count(*) filter (where ${memberFees.status} = 'paid')::int`,
      })
      .from(memberFees)
      .where(eq(memberFees.feePeriodId, latestPeriod.id))

    periodStats = { id: latestPeriod.id, name: latestPeriod.name, paid: Number(paid), total: Number(total) }
  }

  // Bank sync needs attention: items to review, or consent expiring/ended.
  const bankConnection = await currentConnection()
  const [{ reviewCount }] = bankConnection
    ? await db
        .select({ reviewCount: sql<number>`count(*)::int` })
        .from(bankTransactions)
        .where(eq(bankTransactions.status, 'needs_review'))
    : [{ reviewCount: 0 }]
  const bankDaysLeft = bankConnection
    ? Math.ceil((bankConnection.validUntil.getTime() - Date.now()) / 86_400_000)
    : null
  const bankNotices = [
    ...(reviewCount > 0
      ? [{ text: t('bankReviewNotice', { count: reviewCount }), href: '/members/admin/bank-import' }]
      : []),
    ...(bankConnection && bankConnection.status !== 'active'
      ? [{ text: t('bankConnectionEnded'), href: '/members/admin/bank' }]
      : bankConnection && bankDaysLeft !== null && bankDaysLeft <= 14
        ? [{ text: t('bankExpiringSoon', { days: bankDaysLeft }), href: '/members/admin/bank' }]
        : []),
  ]

  const metrics = [
    {
      label: t('totalActiveMembers'),
      value: activeCount,
      note: `${t('newMembersThisYear')} · ${newThisYear}`,
      href: '/members/admin/members',
    },
    { label: t('upcomingEvents'), value: upcomingCount, href: '/members/admin/events?status=published' },
    {
      label: t('unpaidInvoicesCount'),
      value: unpaidCount,
      note: `€${Number(unpaidSum).toFixed(2)}`,
      href: '/members/admin/invoices?status=sent',
    },
    {
      label: t('overdueInvoices'),
      value: overdueCount,
      note: `€${Number(overdueSum).toFixed(2)}`,
      href: '/members/admin/invoices?status=overdue',
      alert: overdueCount > 0,
    },
  ]

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold">{t('dashboard')}</h1>

      {bankNotices.map((n) => (
        <Alert key={n.href + n.text} variant="warning">
          <Link href={n.href} className="font-medium underline">
            {n.text}
          </Link>
        </Alert>
      ))}

      <div className="member-metrics">
        {metrics.map((metric) => (
          <Link key={metric.label} href={metric.href}>
            <span>{metric.label}</span>
            <strong className={metric.alert ? 'text-destructive' : undefined}>{metric.value}</strong>
            {metric.note && <span>{metric.note}</span>}
          </Link>
        ))}
      </div>

      <section>
        <h2 className="mb-4">{t('quickActions')}</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/members/admin/members/new"><UserPlus />{t('addMember')}</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/members/admin/events/new"><Calendar />{t('addEvent')}</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/members/admin/mass-email"><Mail />{t('massEmail')}</Link>
          </Button>
        </div>
      </section>

      <div className="member-columns border-t border-border pt-[var(--member-space)]">
        <section>
          <h2 className="mb-4">{t('recentInvoices')}</h2>
          {recentInvoicesList.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noInvoices')}</p>
          ) : (
            recentInvoicesList.map((inv) => (
              <Link
                key={inv.id}
                href={`/members/admin/invoices/${inv.id}`}
                className="member-activity"
              >
                <div>
                  <strong>#{inv.invoiceNumber}</strong>
                  <p>{inv.recipientName}</p>
                </div>
                <div className="text-right">
                  <strong>€{inv.amount}</strong>
                  <p>{formatDate(inv.sentAt, locale)}</p>
                </div>
              </Link>
            ))
          )}
        </section>

        <div className="space-y-6">
          {/* Fee period progress */}
          {periodStats && periodStats.total > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t('currentFeePeriod')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/members/admin/fees/${periodStats.id}`} className="font-medium underline underline-offset-4">{periodStats.name}</Link>
                  {periodStats.total - periodStats.paid > 0 && (
                    <Link
                      href={`/members/admin/fees/${periodStats.id}?filter=unpaid`}
                      className="text-sm text-primary hover:underline"
                    >
                      {t('unpaidMembersLink', { count: periodStats.total - periodStats.paid })}
                    </Link>
                  )}
                </div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('paymentProgress')}</span>
                  <span>
                    {periodStats.paid}/{periodStats.total}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${(periodStats.paid / periodStats.total) * 100}%`,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <section>
            <h2 className="mb-4">{t('recentMembers')}</h2>
            {recentMembersList.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('noMembers')}</p>
            ) : (
              recentMembersList.map((m) => (
                <Link
                  key={m.id}
                  href={`/members/admin/members/${m.id}`}
                  className="member-activity"
                >
                  <div>
                    <strong>{m.name}</strong>
                    {m.memberNumber && <Badge variant="outline" className="ml-2">#{m.memberNumber}</Badge>}
                  </div>
                  <p>{formatDate(m.memberSince, locale)}</p>
                </Link>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
