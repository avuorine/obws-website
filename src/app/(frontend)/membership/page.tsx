import { getTranslations } from 'next-intl/server'
import { MembershipForm } from '@/components/MembershipForm'

export default async function MembershipPage() {
  const t = await getTranslations('membershipForm')

  return (
    <div className="mx-auto grid max-w-[635px] items-start gap-1 wrap-anywhere sm:gap-7 min-[851px]:max-w-none min-[851px]:grid-cols-[1fr_1.28fr] min-[1031px]:grid-cols-[1fr_1.15fr] min-[1031px]:gap-[clamp(36px,5vw,82px)]">
      <div>
        <h1 className="public-title text-[clamp(1.9375rem,3.54vw,3.4375rem)]">{t('title')}</h1>
        <p className="mt-4 text-[0.9375rem] leading-[1.72] text-pretty text-muted-foreground sm:mt-5 sm:text-[clamp(1rem,1.3vw,1.25rem)]">
          {t('membershipIntro')}
        </p>
        <section className="mt-5 border-t border-border py-5 text-[0.9375rem] leading-relaxed text-muted-foreground sm:mt-8 sm:border-b sm:py-7">
          <h2 className="font-[560]">{t('feeTitle')}</h2>
          <p className="mt-1 mb-3.5 font-serif text-[clamp(2rem,3.2vw,3.25rem)] leading-tight font-[540] tracking-[-.04em] text-foreground">
            {t('feeAmount')}
          </p>
          <p>{t('feeDescription')}</p>
          <p className="mt-1.5">{t('ageRequirement')}</p>
        </section>
      </div>
      <div className="public-panel min-w-0">
        <MembershipForm />
      </div>
    </div>
  )
}
