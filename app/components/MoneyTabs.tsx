'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const PAGES = [
  { name: 'Budget', href: '/BudgetTracker' },
  { name: 'Transactions', href: '/Transaction' },
  { name: 'Spending', href: '/SpendingAnalysis' },
]

export default function MoneyTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Money" className="mb-7 border-b border-line">
      <ul className="-mb-px flex gap-6 overflow-x-auto">
        {PAGES.map(({ name, href }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className="inline-flex min-h-11 items-center border-b-2 border-transparent font-medium text-muted transition-colors hover:text-ink aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
