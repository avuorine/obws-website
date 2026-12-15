'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'

export function DocumentSections({ title, children }: { title: string; children: ReactNode }) {
  const t = useTranslations('common')
  const sections = useRef<HTMLDivElement>(null)
  const [allOpen, setAllOpen] = useState(false)

  useEffect(() => {
    const list = sections.current
    if (!list) return

    // Native details toggles do not bubble. Capture changes to any section.
    const update = () => setAllOpen(!list.querySelector('details:not([open])'))
    list.addEventListener('toggle', update, true)
    return () => list.removeEventListener('toggle', update, true)
  }, [])

  function toggleAll() {
    sections.current?.querySelectorAll('details').forEach((section) => {
      section.open = !allOpen
    })
    setAllOpen(!allOpen)
  }

  return (
    <article className="mx-auto max-w-[920px] wrap-anywhere">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 sm:mb-8">
        <h1 className="public-title">{title}</h1>
        <button
          type="button"
          className="min-h-11 text-sm font-medium underline decoration-brand underline-offset-4 hover:text-brand print:hidden"
          onClick={toggleAll}
        >
          {allOpen ? t('collapseAll') : t('expandAll')}
        </button>
      </div>
      <div ref={sections} className="document-sections border-b border-border">
        {children}
      </div>
    </article>
  )
}
