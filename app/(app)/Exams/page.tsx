'use client'

import { Check, GraduationCap, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useAppData } from '../../components/AppDataProvider'
import { useFeedback } from '../../components/FeedbackProvider'
import { Badge, EmptyState, Field, FormDialog, formText, LoadError, PageHeader, Skeleton, SubjectTag } from '../../components/ui'
import { useList } from '../../components/useList'
import { createExam, deleteExam, errorMessage, Exam, getExams, updateExam } from '@/lib/api'
import { formatClock, parseClassTime, toTimeInput } from '@/lib/classTime'
import { daysUntil, formatDate } from '@/lib/dates'

function ExamForm({ exam, onSaved, onClose, onDelete }: {
  exam?: Exam
  onSaved: (exam: Exam) => void
  onClose: () => void
  onDelete: () => void
}) {
  const handleSubmit = async (data: FormData) => {
    const values = {
      title: formText(data, 'title'),
      subject: formText(data, 'subject'),
      date: formText(data, 'date'),
      time: formatClock(formText(data, 'time')),
      location: formText(data, 'location'),
      duration: formText(data, 'duration'),
      priority: exam?.priority ?? ('Medium' as const),
    }
    if (!exam) return onSaved(await createExam(values))
    // Moving a past exam to a later date puts it back on the upcoming list.
    const isMovedAhead = values.date !== exam.date && daysUntil(values.date) >= 0
    onSaved(await updateExam(exam._id, isMovedAhead ? { ...values, status: 'Upcoming' } : values))
  }

  return (
    <FormDialog
      title={exam ? 'Edit exam' : 'Add exam'}
      submitLabel={exam ? 'Save changes' : 'Add exam'}
      onSubmit={handleSubmit}
      onClose={onClose}
      onDelete={exam && onDelete}
    >
      <Field label="Title"><input name="title" defaultValue={exam?.title} placeholder="Midterm" maxLength={200} required className="input" /></Field>
      <Field label="Subject"><input name="subject" defaultValue={exam?.subject} maxLength={100} required className="input" /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Date"><input type="date" name="date" defaultValue={exam?.date} required className="input" /></Field>
        <Field label="Starts"><input type="time" name="time" defaultValue={toTimeInput(exam && parseClassTime(exam.time)?.start)} required className="input" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Place"><input name="location" defaultValue={exam?.location} maxLength={200} required className="input" /></Field>
        <Field label="Length"><input name="duration" defaultValue={exam?.duration} placeholder="2 hours" maxLength={50} required className="input" /></Field>
      </div>
    </FormDialog>
  )
}

function Countdown({ date }: { date: string }) {
  const days = daysUntil(date)
  return (
    <p className={`w-24 shrink-0 ${days <= 3 ? 'text-warn' : 'text-ink'}`}>
      <span className="block font-display text-4xl font-bold leading-none tabular-nums">{days === 0 ? 'Now' : days}</span>
      <span className="mt-1 block text-sm font-medium">{days === 0 ? 'It is today' : days === 1 ? 'day left' : 'days left'}</span>
    </p>
  )
}

export default function ExamsPage() {
  const { refreshStats } = useAppData()
  const { notify, confirm } = useFeedback()
  const { items, isLoading, error, reload, put, remove } = useList(getExams, 'Your exams could not be loaded.')
  const [editing, setEditing] = useState<Exam | 'new' | null>(null)

  const upcoming = items.filter((exam) => exam.status === 'Upcoming').sort((a, b) => a.date.localeCompare(b.date))
  const past = items.filter((exam) => exam.status !== 'Upcoming').sort((a, b) => b.date.localeCompare(a.date))

  const save = (exam: Exam, message: string) => {
    put(exam)
    refreshStats()
    notify(message)
  }

  const markDone = async (exam: Exam) => {
    try {
      save(await updateExam(exam._id, { status: 'Completed' }), 'Moved to past exams')
    } catch (updateError) {
      notify(errorMessage(updateError, 'Could not update the exam.'), { failed: true })
    }
  }

  const handleDelete = async (exam: Exam) => {
    const confirmed = await confirm({ title: 'Delete this exam?', body: `"${exam.title}" will be removed for good.`, action: 'Delete exam' })
    if (!confirmed) return
    try {
      await deleteExam(exam._id)
      setEditing(null)
      remove(exam._id)
      refreshStats()
      notify('Exam deleted')
    } catch (deleteError) {
      notify(errorMessage(deleteError, 'Could not delete the exam.'), { failed: true })
    }
  }

  return (
    <>
      <PageHeader title="Exams">
        <button onClick={() => setEditing('new')} className="btn btn-primary">
          <Plus className="h-5 w-5" aria-hidden />
          Add exam
        </button>
      </PageHeader>

      {error && <LoadError message={error} onRetry={reload} />}
      {isLoading && <Skeleton rows={3} />}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState
          icon={GraduationCap}
          title="No exams yet"
          action={<button onClick={() => setEditing('new')} className="btn btn-primary">Add your first exam</button>}
        >
          Add your exam dates to see how many days are left. You will get a reminder three days before each one.
        </EmptyState>
      )}

      {!isLoading && items.length > 0 && (
        <div className="space-y-10">
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold">Upcoming</h2>
            {upcoming.length === 0 ? (
              <p className="panel px-5 py-6 text-muted">No exams ahead.</p>
            ) : (
              <ul className="panel divide-y divide-line">
                {upcoming.map((exam) => (
                  <li key={exam._id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-5 sm:flex-nowrap">
                    <Countdown date={exam.date} />
                    <div className="min-w-0 flex-1 basis-48">
                      <h3 className="break-words text-lg font-semibold leading-snug">{exam.title}</h3>
                      <SubjectTag subject={exam.subject} />
                      <p className="mt-1.5 break-words">{formatDate(exam.date)} at {exam.time}, {exam.location}</p>
                      <p className="text-muted">Lasts {exam.duration}</p>
                    </div>
                    <div className="-ml-3 flex sm:ml-0">
                      <button onClick={() => markDone(exam)} title="Mark as done" aria-label={`Mark ${exam.title} as done`} className="btn-icon"><Check className="h-5 w-5" /></button>
                      <button onClick={() => setEditing(exam)} aria-label={`Edit ${exam.title}`} className="btn-icon"><Pencil className="h-5 w-5" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold">Past</h2>
              <ul className="panel divide-y divide-line">
                {past.map((exam) => (
                  <li key={exam._id} className="flex items-center gap-4 py-2 pl-5 pr-2">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                      <h3 className="break-words font-semibold">{exam.title}</h3>
                      <SubjectTag subject={exam.subject} />
                      <span className="text-sm text-muted">{formatDate(exam.date)}</span>
                      {exam.status === 'Cancelled' && <Badge>Cancelled</Badge>}
                    </div>
                    <button onClick={() => setEditing(exam)} aria-label={`Edit ${exam.title}`} className="btn-icon"><Pencil className="h-5 w-5" /></button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {editing && (
        <ExamForm
          exam={editing === 'new' ? undefined : editing}
          onSaved={(exam) => save(exam, editing === 'new' ? 'Exam added' : 'Changes saved')}
          onClose={() => setEditing(null)}
          onDelete={() => editing !== 'new' && handleDelete(editing)}
        />
      )}
    </>
  )
}
