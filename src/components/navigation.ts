import {
  BadgeCheck,
  BookOpen,
  BookOpenText,
  CalendarDays,
  CreditCard,
  FileText,
  Landmark,
  LayoutDashboard,
  Link2,
  Mail,
  Percent,
  ReceiptText,
  Settings,
  Tags,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

export type NavigationRole = 'member' | 'admin' | 'guest' | 'pending'
export type NavigationArea = 'public' | 'member' | 'admin'

export interface NavigationLink {
  href: string
  label: string
  icon: LucideIcon
}

interface NavigationGroup {
  label: string
  icon: LucideIcon
  links: NavigationLink[]
}

export type NavigationItem = NavigationLink | NavigationGroup

const within = (path: string, root: string) => path === root || path.startsWith(root + '/')

// The server layouts enforce access. Never expose a private menu while the session is resolving.
export function navigationArea(path: string, role: NavigationRole): NavigationArea | null {
  if (!within(path, '/members')) return 'public'
  if (role === 'admin' && within(path, '/members/admin')) return 'admin'
  if (role === 'member' || role === 'admin') return 'member'
  return null
}

export function isCurrent(path: string, href: string) {
  if (href === '/' || href === '/members' || href === '/members/admin') return path === href
  return within(path, href)
}

export const sections: Record<NavigationArea, NavigationItem[]> = {
  public: [
    {
      label: 'navigation.about',
      icon: BookOpen,
      links: [
        { href: '/board', label: 'common.board', icon: UsersRound },
        { href: '/rules', label: 'common.rules', icon: BookOpenText },
      ],
    },
    { href: '/membership', label: 'common.membership', icon: BadgeCheck },
  ],
  member: [
    { href: '/members', label: 'membersDashboard.title', icon: LayoutDashboard },
    { href: '/members/events', label: 'events.title', icon: CalendarDays },
    {
      label: 'navigation.benefits',
      icon: CreditCard,
      links: [
        { href: '/members/card', label: 'membershipCard.title', icon: CreditCard },
        { href: '/members/discounts', label: 'discounts.title', icon: Percent },
      ],
    },
    {
      label: 'navigation.account',
      icon: UserRound,
      links: [
        { href: '/members/profile', label: 'profile.title', icon: UserRound },
        { href: '/members/invoices', label: 'invoices.title', icon: ReceiptText },
      ],
    },
  ],
  admin: [
    { href: '/members/admin', label: 'admin.dashboard', icon: LayoutDashboard },
    {
      label: 'admin.members',
      icon: UsersRound,
      links: [
        { href: '/members/admin/members', label: 'navigation.directory', icon: UsersRound },
        { href: '/members/admin/mass-email', label: 'admin.massEmail', icon: Mail },
      ],
    },
    {
      label: 'navigation.activities',
      icon: CalendarDays,
      links: [
        { href: '/members/admin/events', label: 'admin.allEvents', icon: CalendarDays },
        { href: '/members/admin/categories', label: 'admin.categories', icon: Tags },
        { href: '/members/admin/discounts', label: 'admin.discounts', icon: Percent },
      ],
    },
    {
      label: 'navigation.finances',
      icon: Landmark,
      links: [
        { href: '/members/admin/fees', label: 'admin.fees', icon: ReceiptText },
        { href: '/members/admin/invoices', label: 'admin.invoices', icon: FileText },
        { href: '/members/admin/bank-import', label: 'admin.bankImport', icon: Landmark },
        { href: '/members/admin/bank', label: 'admin.bankConnection', icon: Link2 },
      ],
    },
    { href: '/members/admin/settings', label: 'admin.settings', icon: Settings },
  ],
}
