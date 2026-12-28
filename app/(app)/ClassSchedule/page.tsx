'use client'

import { CalendarDays, Plus } from 'lucide-react'
import { useState } from 'react'
import { useAppData, useSubjectStyle } from '../../components/AppDataProvider'
import { useFeedback } from '../../components/FeedbackProvider'
import Timetable from '../../components/Timetable'
import {
  EmptyState, Field, FormDialog, FormError, formText, LoadError, PageHeader, Skeleton,
} from '../../components/ui'
import { useList } from '../../components/useList'
import { createScheduleItem, deleteScheduleItem, errorMessage, getSchedule, ScheduleItem, updateScheduleItem } from '@/lib/api'
import { byStartTime, formatClock, parseClassTime, toTimeInput } from '@/lib/classTime'
import { todayIn, weekdayOf } from '@/lib/dates'

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function ClassForm({ item, onSaved, onClose, onDelete }: {
  item?: ScheduleItem
  onSaved: (item: ScheduleItem) => void
  onClose: () => void
  onDelete: () => void
}) {
  const time = item && parseClassTime(item.time)

  const handleSubmit = async (data: FormData) => {
    const start = formText(data, 'start')
    const end = formText(data, 'end')
    if (end <= start) throw new FormError('The class has to end after it starts.')
    const values = {
      subject: formText(data, 'subject'),
      day: formText(data, 'day'),
      time: `${formatClock(start)} - ${formatClock(end)}`,
      room: formText(data, 'room'),
      professor: formText(data, 'professor'),
    }
    onSaved(item ? await updateScheduleItem(item._id, values) : await createScheduleItem(values))
  }

  return (
    <FormDialog
      title={item ? 'Edit class' : 'Add class'}
      submitLabel={item ? 'Save changes' : 'Add class'}
      onSubmit={handleSubmit}
      onClose={onClose}
      onDelete={item && onDelete}
    >
      <Field label="Subject"><input name="subject" defaultValue={item?.subject} maxLength={100} required className="input" /></Field>
      <Field label="Day">
        <select name="day" defaultValue={item?.day ?? 'Monday'} className="input">
          {WEEK_DAYS.map((day) => <option key={day}>{day}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Starts"><input type="time" name="start" defaultValue={toTimeInput(time?.start)} required className="input" /></Field>
        <Field label="Ends"><input type="time" name="end" defaultValue={toTimeInput(time?.end)} required className="input" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Place"><input name="room" defaultValue={item?.room} maxLength={100} required className="input" /></Field>
        <Field label="Teacher"><input name="professor" defaultValue={item?.professor} maxLength={100} required className="input" /></Field>
      </div>
    </FormDialog>
  )
}

function ClassList({ classes, onSelect }: { classes: ScheduleItem[]; onSelect: (item: ScheduleItem) => void }) {
  const subjectStyle = useSubjectStyle()
  return (
    <ul className="space-y-2">
      {classes.map((item) => (
        <li key={item._id}>
          <button
            onClick={() => onSelect(item)}
            aria-label={`Edit ${item.subject}, ${item.day} ${item.time}`}
            className="subject-fill w-full rounded-xl px-4 py-3 text-left"
            style={subjectStyle(item.subject)}
          >
            <span className="block break-words text-lg font-semibold">{item.subject}</span>
            <span className="block">{item.time}</span>
            <span className="block">{item.room}, {item.professor}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default function ClassSchedulePage() {
  const { refreshStats } = useAppData()
  const subjectStyle = useSubjectStyle()
  const { notify, confirm } = useFeedback()
  const { items, isLoading, error, reload, put, remove } = useList(getSchedule, 'Your schedule could not be loaded.')
  const [editing, setEditing] = useState<ScheduleItem | 'new' | null>(null)

  const today = weekdayOf(todayIn())
  // Weekend columns appear only when there are weekend classes.
  const days = WEEK_DAYS.filter((day, index) => index < 5 || items.some((item) => item.day === day))
  const unplaced = items.filter((item) => !parseClassTime(item.time))

  const handleSaved = (item: ScheduleItem) => {
    put(item)
    refreshStats()
    notify(editing === 'new' ? 'Class added' : 'Changes saved')
  }

  const handleDelete = async (item: ScheduleItem) => {
    const confirmed = await confirm({
      title: 'Delete this class?',
      body: `${item.subject} on ${item.day} will be removed from your schedule.`,
      action: 'Delete class',
    })
    if (!confirmed) return
    try {
      await deleteScheduleItem(item._id)
      setEditing(null)
      remove(item._id)
      refreshStats()
      notify('Class deleted')
    } catch (deleteError) {
      notify(errorMessage(deleteError, 'Could not delete the class.'), { failed: true })
    }
  }

  return (
    <>
      <PageHeader title="Schedule">
        <button onClick={() => setEditing('new')} className="btn btn-primary">
          <Plus className="h-5 w-5" aria-hidden />
          Add class
        </button>
      </PageHeader>

      {error && <LoadError message={error} onRetry={reload} />}
      {isLoading && <Skeleton rows={6} />}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="Your week is empty"
          action={<button onClick={() => setEditing('new')} className="btn btn-primary">Add your first class</button>}
        >
          Add each class once and it repeats every week. Every subject gets its own colour across the app.
        </EmptyState>
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="panel hidden overflow-x-auto p-4 md:block">
            <div style={{ minWidth: `${days.length * 7.5 + 4}rem` }}>
              <Timetable items={items} days={days} today={today} styleOf={subjectStyle} onSelect={(id) => setEditing(items.find((item) => item._id === id) ?? null)} />
            </div>
          </div>

          {/* A week-wide grid does not fit a phone, so list the days instead. */}
          <div className="space-y-7 md:hidden">
            {days.map((day) => {
              const classes = items.filter((item) => item.day === day).sort(byStartTime)
              return (
                <section key={day}>
                  <h2 className={`mb-2 font-display text-lg font-semibold ${day === today ? 'text-brand' : ''}`}>
                    {day}{day === today && ' (today)'}
                  </h2>
                  {classes.length > 0 ? <ClassList classes={classes} onSelect={setEditing} /> : <p className="text-muted">No classes</p>}
                </section>
              )
            })}
          </div>

          {unplaced.length > 0 && (
            <section className="mt-8 hidden md:block">
              <h2 className="mb-2 font-display text-lg font-semibold">Classes without a clear time</h2>
              <ClassList classes={unplaced} onSelect={setEditing} />
            </section>
          )}
        </>
      )}

      {editing && (
        <ClassForm
          item={editing === 'new' ? undefined : editing}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
          onDelete={() => editing !== 'new' && handleDelete(editing)}
        />
      )}
    </>
  )
}
