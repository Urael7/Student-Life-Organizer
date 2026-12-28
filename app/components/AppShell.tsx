'use client'

import {
  Bell, BookOpenCheck, CalendarDays, FolderOpen, GraduationCap, LayoutDashboard, LogOut, Menu, Wallet, X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode, useEffect, useRef } from 'react'
import { useAppData } from './AppDataProvider'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { useUser } from './UserProvider'

const NAVIGATION = [
  { name: 'Today', href: '/dashboard', icon: LayoutDashboard, onPhone: true },
  { name: 'Schedule', href: '/ClassSchedule', icon: CalendarDays, onPhone: true },
  { name: 'Assignments', href: '/Assignments', icon: BookOpenCheck, onPhone: true },
  { name: 'Exams', href: '/Exams', icon: GraduationCap },
  { name: 'Money', href: '/BudgetTracker', icon: Wallet, onPhone: true },
  { name: 'Resources', href: '/resources', icon: FolderOpen },
  { name: 'Notifications', href: '/Notifications', icon: Bell },
]
const MONEY_PATHS = ['/BudgetTracker', '/Transaction', '/SpendingAnalysis']

function useIsCurrent() {
  const pathname = usePathname()
  return (href: string) =>
    href === '/BudgetTracker' ? MONEY_PATHS.includes(pathname) : pathname.startsWith(href)
}

function UnreadCount() {
  const unread = useAppData().stats?.counts.unreadNotifications ?? 0
  if (unread === 0) return null
  return (
    <span className="rounded-full bg-danger-soft px-2 text-sm font-semibold leading-6 text-danger">
      {unread}
      <span className="sr-only"> unread</span>
    </span>
  )
}

function SideNavigation() {
  const isCurrent = useIsCurrent()
  const { user, avatarSrc } = useUser()

  return (
    <div className="flex min-h-full flex-col px-3 py-5">
      <Link href="/dashboard" className="mb-6 self-start rounded-lg px-3"><Logo /></Link>

      <nav aria-label="Main">
        <ul className="space-y-1">
          {NAVIGATION.map(({ name, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent(href) ? 'page' : undefined}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium text-muted transition-colors hover:bg-subtle hover:text-ink aria-[current=page]:bg-brand-soft aria-[current=page]:font-semibold aria-[current=page]:text-brand"
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                {name}
                {href === '/Notifications' && <span className="ml-auto"><UnreadCount /></span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto border-t border-line pt-3">
        <Link href="/profile" className="flex min-h-14 items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-subtle">
          <img src={avatarSrc} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{user?.name ?? 'Your profile'}</span>
            {user?.major && <span className="block truncate text-sm text-muted">{user.major}</span>}
          </span>
        </Link>
        <div className="mt-1 flex items-center justify-between">
          <Link href="/logout" className="btn text-muted hover:bg-subtle hover:text-ink">
            <LogOut className="h-5 w-5" aria-hidden />
            Log out
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </div>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  const isCurrent = useIsCurrent()
  const pathname = usePathname()
  const drawer = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    drawer.current?.close()
  }, [pathname])

  return (
    <div className="lg:pl-64">
      <a href="#main" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto border-r border-line bg-surface lg:block">
        <SideNavigation />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link href="/dashboard" className="rounded-lg"><Logo /></Link>
        <Link href="/Notifications" className="btn-icon -mr-2 w-auto gap-1 px-2.5" aria-label="Notifications">
          <UnreadCount />
          <Bell className="h-5 w-5" />
        </Link>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:px-10 lg:pb-16">
        {children}
      </main>

      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {NAVIGATION.filter((item) => item.onPhone).map(({ name, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent(href) ? 'page' : undefined}
                className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted aria-[current=page]:font-bold aria-[current=page]:text-brand"
              >
                <Icon className="h-[1.375rem] w-[1.375rem]" aria-hidden />
                {name}
              </Link>
            </li>
          ))}
          <li>
            <button
              onClick={() => drawer.current?.showModal()}
              className="flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium text-muted"
            >
              <Menu className="h-[1.375rem] w-[1.375rem]" aria-hidden />
              More
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={drawer}
        aria-label="Menu"
        onClick={(event) => {
          // Only the backdrop reports the dialog itself as the target.
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto overscroll-contain border-r border-line bg-surface p-0 text-ink open:animate-drawer-in"
      >
        <SideNavigation />
        <button onClick={() => drawer.current?.close()} aria-label="Close menu" className="btn-icon absolute right-2 top-3.5">
          <X className="h-5 w-5" />
        </button>
      </dialog>
    </div>
  )
}
