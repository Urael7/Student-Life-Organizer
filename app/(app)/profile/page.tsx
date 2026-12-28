'use client'

import { Pencil } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAppData, useSubjectStyle } from '../../components/AppDataProvider'
import { PageHeader, Skeleton } from '../../components/ui'
import { useUser } from '../../components/UserProvider'
import { getSchedule, ScheduleItem } from '@/lib/api'
import { formatDate } from '@/lib/dates'

export default function ProfilePage() {
  const { user, avatarSrc } = useUser()
  const { stats } = useAppData()
  const subjectStyle = useSubjectStyle()
  const [classes, setClasses] = useState<ScheduleItem[]>([])

  useEffect(() => {
    // The rest of the page is still useful without the courses.
    getSchedule().then(setClasses).catch(() => {})
  }, [])

  if (!user) {
    return (
      <>
        <PageHeader title="Profile" />
        <Skeleton />
      </>
    )
  }

  const courses = [...new Map(classes.map((item) => [item.subject, item.professor]))].sort(([a], [b]) => a.localeCompare(b))
  const details = [
    ['Email', user.email],
    ['Phone', user.phone],
    ['Student ID', user.studentId],
    ['Date of birth', user.dateOfBirth && formatDate(user.dateOfBirth).replace(/^\w+, /, '')],
    ['Address', user.address],
  ].filter(([, value]) => value)

  return (
    <>
      <PageHeader title="Profile">
        <Link href="/profile/edit" className="btn btn-secondary">
          <Pencil className="h-4 w-4" aria-hidden />
          Edit profile
        </Link>
      </PageHeader>

      <section className="flex flex-col gap-5 border-b border-line pb-8 sm:flex-row sm:items-center sm:gap-7">
        <img src={avatarSrc} alt="" className="h-24 w-24 rounded-2xl object-cover sm:h-28 sm:w-28" />
        <div className="min-w-0">
          <h2 className="break-words font-display text-2xl font-bold sm:text-3xl">{user.name}</h2>
          {(user.major || user.year) && <p className="mt-1 text-lg text-muted">{[user.major, user.year].filter(Boolean).join(', ')}</p>}
          {user.bio && <p className="mt-3 max-w-prose whitespace-pre-line break-words">{user.bio}</p>}
        </div>
      </section>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold">Details</h2>
          <dl className="divide-y divide-line">
            {details.map(([label, value]) => (
              <div key={label} className="grid gap-x-6 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muted">{label}</dt>
                <dd className="min-w-0 break-words font-medium">{value}</dd>
              </div>
            ))}
            {stats && (
              <div className="grid gap-x-6 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muted">Assignments</dt>
                <dd className="font-medium">{stats.counts.completedTasks} of {stats.counts.assignments} done</dd>
              </div>
            )}
          </dl>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold">Courses</h2>
          {courses.length === 0 ? (
            <p className="text-muted">Courses come from your <Link href="/ClassSchedule" className="link">schedule</Link>. Add a class to see it here.</p>
          ) : (
            <ul className="space-y-2">
              {courses.map(([subject, professor]) => (
                <li key={subject} className="subject-fill rounded-xl px-4 py-3" style={subjectStyle(subject)}>
                  <p className="break-words font-semibold">{subject}</p>
                  <p>{professor}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
