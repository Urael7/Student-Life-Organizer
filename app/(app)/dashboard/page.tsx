'use client'

import { CalendarDays, GraduationCap, BookOpenCheck } from 'lucide-react'
import Link from 'next/link'
import { useAppData, useSubjectStyle } from '../../components/AppDataProvider'
import { Badge, EmptyState, PageHeader, ProgressBar, Skeleton, SubjectTag, Tone } from '../../components/ui'
import { useUser } from '../../components/UserProvider'
import { CurrentBudget, Deadline, ScheduleItem } from '@/lib/api'
import { daysUntil, dueLabel, formatDate, formatMonth, todayIn } from '@/lib/dates'
import { formatMoney } from '@/lib/finance'

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  return hour < 18 ? 'Good afternoon' : 'Good evening'
}

function SectionTitle({ children, href, link }: { children: string; href: string; link: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 className="font-display text-xl font-semibold">{children}</h2>
      <Link href={href} className="link inline-flex min-h-11 items-center text-[0.9375rem]">
        {link}
      </Link>
    </div>
  )
}

function ClassesToday({ classes }: { classes: ScheduleItem[] }) {
  const subjectStyle = useSubjectStyle()
  if (classes.length === 0) {
    return <p className="panel px-5 py-6 text-muted">No classes today.</p>
  }
  return (
    <ol className="space-y-2">
      {classes.map((item) => (
        <li key={item._id} className="subject-fill rounded-xl px-4 py-3" style={subjectStyle(item.subject)}>
          <p className="text-lg font-semibold">{item.subject}</p>
          <p>{item.time}</p>
          <p>{item.room}, {item.professor}</p>
        </li>
      ))}
    </ol>
  )
}

function urgency(date: string): Tone {
  const days = daysUntil(date)
  if (days < 0) return 'danger'
  return days <= 2 ? 'warn' : 'neutral'
}

function Deadlines({ deadlines }: { deadlines: Deadline[] }) {
  if (deadlines.length === 0) {
    return <p className="panel px-5 py-6 text-muted">Nothing due. Add an assignment or exam and it will show up here.</p>
  }
  return (
    <ul className="panel divide-y divide-line">
      {deadlines.map(({ id, kind, title, subject, date }) => {
        const Icon = kind === 'exam' ? GraduationCap : BookOpenCheck
        return (
          <li key={id}>
            <Link
              href={kind === 'exam' ? '/Exams' : '/Assignments'}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-subtle sm:px-5"
            >
              <Icon className="h-5 w-5 shrink-0 text-muted" aria-label={kind === 'exam' ? 'Exam' : 'Assignment'} />
              <span className="min-w-0 flex-1 basis-40">
                <span className="block break-words font-semibold">{title}</span>
                <SubjectTag subject={subject} />
              </span>
              <span className="ml-auto flex flex-col items-end gap-1 text-sm text-muted">
                <Badge tone={urgency(date)}>
                  {kind === 'exam' ? dueLabel(date).replace('Due today', 'Today').replace('Due tomorrow', 'Tomorrow') : dueLabel(date)}
                </Badge>
                {formatDate(date)}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function BudgetSummary({ month, limit, used }: CurrentBudget) {
  const percent = limit > 0 ? (used / limit) * 100 : 0
  return (
    <div className="panel p-5">
      <p className="text-muted">Spent in {formatMonth(month)}</p>
      <p className="mb-3 mt-1 font-display text-3xl font-bold tabular-nums">{formatMoney(used)}</p>
      {limit > 0 ? (
        <>
          <ProgressBar value={percent} tone={percent > 100 ? 'danger' : percent >= 80 ? 'warn' : 'brand'} label="Budget used" />
          <p className={`mt-2.5 ${percent > 100 ? 'font-semibold text-danger' : 'text-muted'}`}>
            {percent > 100
              ? `${formatMoney(used - limit)} over your ${formatMoney(limit)} limit`
              : `${formatMoney(limit - used)} left of ${formatMoney(limit)}`}
          </p>
        </>
      ) : (
        <Link href="/BudgetTracker" className="link">Set a monthly limit</Link>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const { firstName } = useUser()
  const { stats, isLoading } = useAppData()

  // The greeting depends on the student's clock, so wait until the data is here.
  if (!stats) {
    return (
      <>
        <PageHeader title="Today" />
        {isLoading ? <Skeleton rows={5} /> : <p className="text-muted">Your overview could not be loaded. Refresh the page to try again.</p>}
      </>
    )
  }

  const { counts, classesToday, deadlines, budget } = stats
  const isNew = counts.assignments === 0 && counts.activeCourses === 0 && counts.upcomingExams === 0
  const facts = [
    [counts.pendingTasks, 'to do'],
    [counts.overdueTasks, 'overdue'],
    [counts.upcomingExams, counts.upcomingExams === 1 ? 'exam ahead' : 'exams ahead'],
    [counts.weeklyClassHours, 'class hours a week'],
  ] as const

  return (
    <>
      <PageHeader title={`${greeting(new Date().getHours())}${firstName ? `, ${firstName}` : ''}`} />
      <div className="-mt-4 mb-8 sm:-mt-6">
        <p className="text-lg text-muted">
          {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 border-y border-line py-5 sm:flex sm:flex-wrap">
          {facts.map(([value, label]) => (
            <div key={label} className="flex items-baseline gap-2">
              <dd className={`order-first font-display text-2xl font-bold tabular-nums ${label === 'overdue' && value > 0 ? 'text-danger' : ''}`}>{value}</dd>
              <dt className="text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </div>

      {isNew && (
        <div className="mb-10">
          <EmptyState
            icon={CalendarDays}
            title="Start with your timetable"
            action={<Link href="/ClassSchedule" className="btn btn-primary">Add your classes</Link>}
          >
            Add your weekly classes first. Then add assignments and exams, and this page will tell you what is next.
          </EmptyState>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <SectionTitle href="/Assignments" link="All assignments">Coming up</SectionTitle>
          <Deadlines deadlines={deadlines} />
        </section>
        <div className="space-y-10">
          <section>
            <SectionTitle href="/ClassSchedule" link="Full week">Classes today</SectionTitle>
            <ClassesToday classes={classesToday} />
          </section>
          <section>
            <SectionTitle href="/BudgetTracker" link="Open budget">Budget</SectionTitle>
            <BudgetSummary {...budget} month={budget.month || todayIn().slice(0, 7)} />
          </section>
        </div>
      </div>
    </>
  )
}
