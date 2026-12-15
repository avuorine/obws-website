import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

const otherBoardMembers = [
  { name: 'Benjamin Burman', role: 'secretary' },
  { name: 'Conny Södergård', role: 'treasurer' },
] as const

const contacts = [
  { email: 'chairman@obws.fi', label: 'generalEnquiries' },
  { email: 'members@obws.fi', label: 'membershipMatters' },
] as const

export default async function BoardPage() {
  const t = await getTranslations('board')

  return (
    <article className="wrap-anywhere">
      <h1 className="public-title">{t('title')}</h1>
      <div className="mt-[clamp(25px,3.5vw,54px)] grid items-start gap-[clamp(32px,4vw,75px)] min-[1031px]:grid-cols-[2.7fr_1fr]">
        <section aria-label={t('members')}>
          <div className="grid items-start gap-[clamp(24px,2.4vw,40px)] sm:grid-cols-[1fr_1.35fr]">
            <Image
              src="/av.png"
              alt="Andreas Vuorinen"
              width={500}
              height={333}
              sizes="(min-width: 1031px) 310px, (min-width: 640px) 38vw, 95vw"
              className="h-auto w-full max-w-[500px] rounded-md"
            />
            <div>
              <p className="mb-2 text-[0.6875rem] font-semibold tracking-[.13em] text-brand uppercase">
                {t('chairman')}
              </p>
              <h2 className="public-subtitle">Andreas Vuorinen</h2>
              <p className="mt-3.5 text-[0.9375rem] leading-[1.72] text-pretty text-muted-foreground sm:text-base">
                {t('chairmanBio')}
              </p>
            </div>
          </div>
          <dl className="mt-7 border-t border-border">
            {otherBoardMembers.map(({ name, role }) => (
              <div
                key={name}
                className="grid items-center gap-1 border-b border-border py-4 sm:grid-cols-[1fr_1.35fr] sm:gap-[clamp(24px,2.4vw,40px)]"
              >
                <dt className="text-sm text-muted-foreground">{t(role)}</dt>
                <dd className="font-[550]">{name}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside>
          <h2 className="public-subtitle">{t('contact')}</h2>
          <dl className="mt-4 border-t border-border sm:mt-7 sm:max-[1030px]:flex sm:max-[1030px]:gap-14">
            {contacts.map(({ email, label }) => (
              <div key={email} className="border-b border-border py-4 sm:max-[1030px]:border-0">
                <dt className="text-sm text-muted-foreground">{t(label)}</dt>
                <dd className="mt-1 font-[550]">
                  <a
                    href={`mailto:${email}`}
                    className="py-2 underline-offset-4 hover:text-brand hover:underline"
                  >
                    {email}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </article>
  )
}
