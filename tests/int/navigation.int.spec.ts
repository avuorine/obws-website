import { describe, expect, it } from 'vitest'
import { isCurrent, navigationArea, sections, type NavigationArea } from '@/components/navigation'
import sv from '@/i18n/dictionaries/sv.json'
import fi from '@/i18n/dictionaries/fi.json'
import en from '@/i18n/dictionaries/en.json'

function links(area: NavigationArea) {
  return sections[area].flatMap((item) => ('links' in item ? item.links : [item]))
}

describe('Header navigation', () => {
  it('keeps the membership application public and hides private menus until sign-in', () => {
    for (const role of ['pending', 'guest'] as const) {
      expect(navigationArea('/membership', role)).toBe('public')
      expect(navigationArea('/members', role)).toBeNull()
      expect(navigationArea('/members/admin/settings', role)).toBeNull()
    }
    expect(links('public').map((item) => item.href)).toEqual(['/board', '/rules', '/membership'])
  })

  it('only shows administrator tools to administrators inside the administration area', () => {
    expect(navigationArea('/members/admin/events/2', 'member')).toBe('member')
    expect(navigationArea('/members/admin/events/2', 'admin')).toBe('admin')
    expect(navigationArea('/members/events/2', 'admin')).toBe('member')
    expect(navigationArea('/board', 'admin')).toBe('public')
    expect(links('member').some((item) => item.href.startsWith('/members/admin'))).toBe(false)
    expect(links('admin').every((item) => item.href.startsWith('/members/admin'))).toBe(true)
  })

  it('selects one matching destination for nested routes and distinct bank pages', () => {
    for (const [path, destination] of [
      ['/members/admin', '/members/admin'],
      ['/members/admin/bank-import', '/members/admin/bank-import'],
      ['/members/admin/bank', '/members/admin/bank'],
      ['/members/admin/fees/new', '/members/admin/fees'],
      ['/members/admin/members/1', '/members/admin/members'],
      ['/members/events/123', '/members/events'],
      ['/members', '/members'],
      ['/membership', '/membership'],
    ]) {
      const active = [...links('public'), ...links('member'), ...links('admin')].filter(
        ({ href }) => isCurrent(path, href),
      )
      expect(active.map(({ href }) => href)).toEqual([destination])
    }
  })

  it('preserves all six member and eleven administration destinations in all three languages', () => {
    expect(new Set(links('member').map(({ href }) => href)).size).toBe(6)
    expect(new Set(links('admin').map(({ href }) => href)).size).toBe(11)
    for (const locale of [sv, fi, en]) {
      for (const items of Object.values(sections)) {
        for (const item of items) {
          expect(locale).toHaveProperty(item.label)
          if ('links' in item)
            for (const link of item.links) expect(locale).toHaveProperty(link.label)
        }
      }
    }
  })
})
