import Link from 'next/link'
import ExampleWeek from '../components/ExampleWeek'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(26rem,2fr)_3fr]">
      <div className="flex flex-col bg-surface px-5 py-5 sm:px-10 lg:px-14">
        <header className="flex items-center justify-between">
          <Link href="/" className="rounded-lg"><Logo /></Link>
          <ThemeToggle />
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</main>
      </div>
      <div aria-hidden className="hidden items-center overflow-hidden border-l border-line px-10 lg:flex">
        <div className="w-full min-w-[40rem]"><ExampleWeek /></div>
      </div>
    </div>
  )
}
