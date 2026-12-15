import { BookOpen, Handshake, MapPinned, UsersRound, Wine } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Logo } from '@/components/Logo'
import { MembershipLink } from '@/components/MembershipLink'
import styles from './page.module.css'

const activities = [
  ['tastings', Wine],
  ['education', BookOpen],
  ['trips', MapPinned],
  ['events', UsersRound],
  ['collaboration', Handshake],
] as const

function Barley() {
  return (
    <svg
      viewBox="0 0 111 42"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M108 28C65 13 27 23 3 21M73 21Q54 13 46 3M85 22Q64 11 60 0M87 23Q68 25 48 36M102 27Q79 28 59 42" />
      <path d="M56 19Q44 9 27 8Q37 17 56 19ZM41 20Q27 12 16 15Q29 19 41 20ZM69 21Q60 12 47 10Q54 18 69 21ZM57 21Q42 22 31 32Q46 30 57 21ZM41 21Q28 21 17 28Q33 27 41 21ZM70 22Q59 21 47 30Q60 28 70 22Z" />
    </svg>
  )
}

export default async function HomePage() {
  const t = await getTranslations('landing')
  const [name, legalForm] = t('associationName').split(/ (?=rf\.$)/)

  return (
    <article className="landing text-center">
      <div className={styles.crest} aria-hidden="true">
        <Barley />
        <Logo />
        <Barley />
      </div>
      <p className={styles.tagline}>{t('tagline')}</p>
      <h1 className={styles.title}>
        {name}
        {legalForm && <span>&nbsp;{legalForm}</span>}
      </h1>
      <p className={styles.intro}>{t('intro')}</p>
      <MembershipLink className={styles.action} />

      <section className={styles.activities}>
        <h2>{t('activities')}</h2>
        <ul>
          {activities.map(([key, Icon]) => (
            <li key={key}>
              <Icon size={32} strokeWidth={1.35} aria-hidden="true" />
              {t(`activitiesList.${key}`)}
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
