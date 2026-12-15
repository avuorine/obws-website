import React from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import { Inter, Playfair_Display } from 'next/font/google'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CookieConsent } from '@/components/CookieConsent'
import { AnalyticsWrapper } from '@/components/AnalyticsWrapper'
import './styles.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata = {
  title: 'Österbottens Whiskysällskap rf.',
  description: 'Österbottens Whiskysällskap rf. — whiskyförening i Österbotten',
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const messages = await getMessages()

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <NextIntlClientProvider messages={messages}>
          <Header />
          <main id="main" tabIndex={-1} className="site-main wide:max-w-7xl">
            {children}
          </main>
          <CookieConsent />
          <Footer />
        </NextIntlClientProvider>
        <AnalyticsWrapper />
      </body>
    </html>
  )
}
