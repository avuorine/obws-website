import { ChevronDown } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { DocumentSections } from './DocumentSections'

type Section = {
  title: string
  content: string
  activities?: string
  activityList?: string[]
  support?: string
  supportList?: string[]
  items?: string[]
  note?: string
}

type LegalPage = 'privacy' | 'terms' | 'rules'

export async function LegalDocument({ document }: { document: LegalPage }) {
  const t = await getTranslations(document)
  const sections = t.raw('sections') as Record<string, Section>

  return (
    <DocumentSections title={t('title')}>
      {Object.entries(sections).map(([number, section], index) => (
        <details
          key={number}
          id={`section-${number}`}
          open={index === 0}
          className="group border-t border-border"
        >
          <summary className="list-none hover:text-brand [&::-webkit-details-marker]:hidden">
            <h2 className="flex min-h-15 items-center justify-between gap-4 py-4 font-serif text-lg leading-[1.3] font-[560] tracking-[-.018em] sm:py-5 sm:text-[clamp(1.1875rem,1.7vw,1.5625rem)]">
              {section.title}
              <ChevronDown
                size={19}
                className="shrink-0 group-open:rotate-180 print:hidden"
                aria-hidden
              />
            </h2>
          </summary>
          <div className="mb-6 max-w-[78ch] space-y-3 leading-[1.72] text-pretty text-muted-foreground">
            <p>{section.content}</p>
            {section.activities && <p className="font-semibold">{section.activities}</p>}
            {section.activityList && <Items list={section.activityList} />}
            {section.support && <p className="font-semibold">{section.support}</p>}
            {section.supportList && <Items list={section.supportList} />}
            {section.items && <Items list={section.items} ordered />}
            {section.note && <p className="italic">{section.note}</p>}
          </div>
        </details>
      ))}
    </DocumentSections>
  )
}

function Items({ list, ordered }: { list: string[]; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List className={ordered ? 'list-decimal' : 'list-disc'}>
      {list.map((item) => (
        <li key={item} className="my-2 ml-6">
          {item}
        </li>
      ))}
    </List>
  )
}
