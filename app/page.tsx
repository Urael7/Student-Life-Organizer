import { Check } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import ExampleWeek, { exampleStyle } from './components/ExampleWeek'
import Logo from './components/Logo'
import ThemeToggle from './components/ThemeToggle'
import { DEMO_MODE } from '@/lib/config'
import { REPO_URL } from '@/lib/site'

function Feature({ title, body, children, flip = false }: { title: string; body: string; children: ReactNode; flip?: boolean }) {
  return (
    <section className="grid items-center gap-8 py-14 md:grid-cols-2 md:gap-16 md:py-20">
      <div className={flip ? 'md:order-last' : ''}>
        <h2 className="font-display text-3xl font-bold sm:text-4xl">{title}</h2>
        <p className="mt-4 max-w-md text-lg text-muted">{body}</p>
      </div>
      <div>{children}</div>
    </section>
  )
}

const DEADLINES = [
  { title: 'Lab report 4', subject: 'Physics', due: 'Due tomorrow', tone: 'bg-warn-soft text-warn' },
  { title: 'Midterm exam', subject: 'Calculus II', due: '6 days left', tone: 'bg-subtle text-muted' },
  { title: 'Linked list project', subject: 'Data Structures', due: '9 days left', tone: 'bg-subtle text-muted' },
]

export default function LandingPage() {
  return (
    <div className="bg-surface">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href="/login" className="btn btn-secondary">Log in</Link>
        </div>
      </header>

      <main>
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-16">
          <h1 className="max-w-4xl font-display text-[2.75rem] font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
            Know where to be and what is due
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">
            UniMate keeps your classes, assignments, exams, study files and monthly budget in one place. It is free for students.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-primary min-h-12 px-6 text-base">Create an account</Link>
            {DEMO_MODE && <Link href="/login" className="btn btn-secondary min-h-12 px-6 text-base">Try the demo</Link>}
          </div>
        </div>

        <div role="img" aria-label="An example week of classes on the UniMate timetable" className="border-y border-line bg-canvas">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
            <div className="hidden md:block"><ExampleWeek /></div>
            <div className="md:hidden"><ExampleWeek days={3} /></div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl divide-y divide-line px-4 sm:px-6">
          <Feature title="Deadlines before they are late" body="Assignments and exams share one list, soonest first. You get a reminder two days before work is due and three days before an exam.">
            <ul className="panel divide-y divide-line">
              {DEADLINES.map(({ title, subject, due, tone }) => (
                <li key={title} className="flex items-center gap-4 px-5 py-4">
                  <span className="subject-dot h-3 w-3 shrink-0 rounded-sm" style={exampleStyle(subject)} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-muted">{subject}</span>
                  </span>
                  <span className={`shrink-0 rounded-md px-2 py-0.5 text-sm font-semibold ${tone}`}>{due}</span>
                </li>
              ))}
            </ul>
          </Feature>

          <Feature flip title="A budget in birr" body="Set a monthly limit, record what you spend, and see what is left. Charts show which months and categories cost the most.">
            <div className="panel p-6">
              <p className="text-muted">Spent this month</p>
              <p className="mt-1 font-display text-4xl font-bold tabular-nums">ETB 2,340.00</p>
              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-subtle"><div className="h-full w-[58.5%] rounded-full bg-brand" /></div>
              <p className="mt-2.5 text-muted">ETB 1,660.00 left of ETB 4,000.00</p>
            </div>
          </Feature>

          <Feature title="Notes your course can find" body="Upload lecture notes and past papers. Keep them to yourself, share them with one course, or open them to everyone.">
            <ul className="space-y-3 text-lg">
              {['Names in Amharic work, like ማስታወሻ.pdf', 'Search by name, course or tag', 'Works on your phone, in light or dark mode'].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          </Feature>
        </div>
      </main>

      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <Logo />
          <p className="text-muted">
            Open source under the MIT License. <a href={REPO_URL} className="link">See the code on GitHub</a>
          </p>
        </div>
      </footer>
    </div>
  )
}
