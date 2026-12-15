import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
import { getMember } from '@/lib/auth-server'
import { LoginForm } from '@/components/LoginForm'

export default async function LoginPage() {
  const member = await getMember()
  if (member) redirect('/members')

  const t = await getTranslations()

  return (
    <div className="mx-auto my-[clamp(12px,4.2vw,65px)] grid max-w-[900px] items-center gap-9 min-[851px]:grid-cols-2 min-[851px]:gap-[clamp(42px,8vw,130px)]">
      <section className="mx-auto w-full max-w-[480px]">
        <h1 className="public-title mb-5 sm:mb-7">{t('auth.loginTitle')}</h1>
        <LoginForm />
      </section>
      <aside className="public-panel mx-auto w-full max-w-[480px]">
        <h2 className="public-subtitle">{t('common.membership')}</h2>
        <p className="mt-3 mb-4 text-[0.9375rem] leading-[1.72] text-pretty text-muted-foreground">
          {t('membershipForm.membershipIntro')}
        </p>
        <Link
          href="/membership"
          className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-brand underline-offset-4 hover:text-brand"
        >
          {t('landing.learnMore')}
        </Link>
      </aside>
    </div>
  )
}
