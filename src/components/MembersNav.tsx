'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { ChevronDown, Home } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { isCurrent, sections, type NavigationArea, type NavigationLink } from './navigation'
import styles from './navigation.module.css'

interface NavigationProps {
  area: NavigationArea
  closeDrawer?: () => void
}

function PageLink({
  item,
  withIcon = false,
  onNavigate,
}: {
  item: NavigationLink
  withIcon?: boolean
  onNavigate?: () => void
}) {
  const t = useTranslations()
  const path = usePathname()
  return (
    <Link
      href={item.href}
      aria-current={
        path === item.href ? 'page' : isCurrent(path, item.href) ? 'location' : undefined
      }
      onNavigate={onNavigate}
    >
      {withIcon && <item.icon size={19} aria-hidden />}
      {t(item.label)}
    </Link>
  )
}

export function Navigation({ area, closeDrawer }: NavigationProps) {
  const t = useTranslations()
  const path = usePathname()
  return (
    <nav
      className={closeDrawer ? styles.mobileNav : styles.desktopNav}
      aria-label={t('common.menu')}
    >
      {closeDrawer && area === 'public' && (
        <PageLink
          item={{ href: '/', icon: Home, label: 'common.home' }}
          withIcon
          onNavigate={closeDrawer}
        />
      )}
      {sections[area].map((item) => {
        if ('href' in item) {
          return (
            <PageLink
              key={item.href}
              item={item}
              withIcon={!!closeDrawer}
              onNavigate={closeDrawer}
            />
          )
        }

        const active = item.links.some(({ href }) => isCurrent(path, href))
        if (closeDrawer) {
          return (
            <details key={item.label} open={active || area !== 'admin'}>
              <summary>
                <item.icon size={19} aria-hidden />
                {t(item.label)}
                <ChevronDown size={16} aria-hidden />
              </summary>
              <div className={styles.subLinks}>
                {item.links.map((link) => (
                  <PageLink key={link.href} item={link} onNavigate={closeDrawer} />
                ))}
              </div>
            </details>
          )
        }

        return (
          <DropdownMenu.Root key={item.label} modal={false}>
            <DropdownMenu.Trigger data-active={active || undefined}>
              {t(item.label)}
              <ChevronDown size={16} aria-hidden />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className={styles.popup}
                align="start"
                alignOffset={-18}
                collisionPadding={16}
              >
                {item.links.map(({ href, label, icon: Icon }) => (
                  <DropdownMenu.Item key={href} asChild>
                    <Link href={href} aria-current={isCurrent(path, href) ? 'location' : undefined}>
                      <Icon size={17} aria-hidden />
                      {t(label)}
                    </Link>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )
      })}
    </nav>
  )
}

export function SectionLinks({ area }: Pick<NavigationProps, 'area'>) {
  const path = usePathname()
  const t = useTranslations()
  const group = sections[area].find(
    (item) => 'links' in item && item.links.some(({ href }) => isCurrent(path, href)),
  )
  if (!group || !('links' in group)) return null

  return (
    <nav className={styles.siblings} aria-label={t(group.label)}>
      {group.links.map((item) => (
        <PageLink key={item.href} item={item} />
      ))}
    </nav>
  )
}
