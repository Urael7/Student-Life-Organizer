'use client'

import { BookOpenCheck, Check, Download, Paperclip, Pencil, Plus, Search } from 'lucide-react'
import { ChangeEvent, useState } from 'react'
import { useAppData } from '../../components/AppDataProvider'
import { useFeedback } from '../../components/FeedbackProvider'
import {
  Badge, EmptyState, Field, FormDialog, formText, LoadError, PageHeader, Skeleton, SubjectTag, Tabs,
} from '../../components/ui'
import { useList } from '../../components/useList'
import {
  Assignment, createAssignment, deleteAssignment, downloadAssignmentFile, errorMessage, getAssignments,
  submitAssignmentFile, updateAssignment,
} from '@/lib/api'
import { MAX_UPLOAD_MB } from '@/lib/config'
import { daysUntil, dueLabel, formatDate } from '@/lib/dates'

type View = 'todo' | 'overdue' | 'done' | 'all'

const VIEWS: Record<View, (assignment: Assignment) => boolean> = {
  todo: (assignment) => !assignment.completed,
  overdue: (assignment) => assignment.status === 'Overdue',
  done: (assignment) => assignment.completed,
  all: () => true,
}

function AssignmentForm({ assignment, subjects, onSaved, onClose, onDelete }: {
  assignment?: Assignment
  subjects: string[]
  onSaved: (assignment: Assignment) => void
  onClose: () => void
  onDelete: () => void
}) {
  const handleSubmit = async (data: FormData) => {
    const values = {
      title: formText(data, 'title'),
      subject: formText(data, 'subject'),
      description: formText(data, 'description'),
      dueDate: formText(data, 'dueDate'),
      priority: formText(data, 'priority') as Assignment['priority'],
    }
    onSaved(assignment ? await updateAssignment(assignment._id, values) : await createAssignment(values))
  }

  return (
    <FormDialog
      title={assignment ? 'Edit assignment' : 'Add assignment'}
      submitLabel={assignment ? 'Save changes' : 'Add assignment'}
      onSubmit={handleSubmit}
      onClose={onClose}
      onDelete={assignment && onDelete}
    >
      <Field label="Title"><input name="title" defaultValue={assignment?.title} maxLength={200} required className="input" /></Field>
      <Field label="Subject">
        <input name="subject" defaultValue={assignment?.subject} list="assignment-subjects" maxLength={100} required className="input" />
      </Field>
      <datalist id="assignment-subjects">{subjects.map((subject) => <option key={subject} value={subject} />)}</datalist>
      <Field label="Details (optional)">
        <textarea name="description" defaultValue={assignment?.description} rows={3} maxLength={2000} className="input" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Due date"><input type="date" name="dueDate" defaultValue={assignment?.dueDate} required className="input" /></Field>
        <Field label="Priority">
          <select name="priority" defaultValue={assignment?.priority ?? 'Medium'} className="input">
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </Field>
      </div>
    </FormDialog>
  )
}

export default function AssignmentsPage() {
  const { refreshStats } = useAppData()
  const { notify, confirm } = useFeedback()
  const { items, isLoading, error, reload, put, remove } = useList(getAssignments, 'Your assignments could not be loaded.')
  const [view, setView] = useState<View>('todo')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Assignment | 'new' | null>(null)

  const subjects = [...new Set(items.map((item) => item.subject))].sort()
  const query = search.trim().toLowerCase()
  const visible = items
    .filter(VIEWS[view])
    .filter((item) => `${item.title} ${item.subject}`.toLowerCase().includes(query))
    .sort((a, b) => (view === 'done' ? b.dueDate.localeCompare(a.dueDate) : a.dueDate.localeCompare(b.dueDate)))

  const save = (assignment: Assignment, message: string) => {
    put(assignment)
    refreshStats()
    notify(message)
  }

  const attempt = async (action: () => Promise<void>, failure: string) => {
    try {
      await action()
    } catch (actionError) {
      notify(errorMessage(actionError, failure), { failed: true })
    }
  }

  const toggle = (assignment: Assignment) =>
    attempt(async () => {
      const updated = await updateAssignment(assignment._id, { completed: !assignment.completed })
      save(updated, updated.completed ? 'Marked as done' : 'Moved back to to do')
    }, 'Could not update the assignment.')

  const attach = (assignment: Assignment, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Cleared so that picking the same file again still triggers an upload.
    event.target.value = ''
    if (!file) return
    attempt(async () => save(await submitAssignmentFile(assignment._id, file), 'File attached and marked as done'), 'Could not attach the file.')
  }

  const handleDelete = async (assignment: Assignment) => {
    const confirmed = await confirm({
      title: 'Delete this assignment?',
      body: `"${assignment.title}" and any file attached to it will be removed for good.`,
      action: 'Delete assignment',
    })
    if (!confirmed) return
    attempt(async () => {
      await deleteAssignment(assignment._id)
      setEditing(null)
      remove(assignment._id)
      refreshStats()
      notify('Assignment deleted')
    }, 'Could not delete the assignment.')
  }

  const count = (name: View) => items.filter(VIEWS[name]).length

  return (
    <>
      <PageHeader title="Assignments">
        <button onClick={() => setEditing('new')} className="btn btn-primary">
          <Plus className="h-5 w-5" aria-hidden />
          Add assignment
        </button>
      </PageHeader>

      {error && <LoadError message={error} onRetry={reload} />}
      {isLoading && <Skeleton />}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState
          icon={BookOpenCheck}
          title="No assignments yet"
          action={<button onClick={() => setEditing('new')} className="btn btn-primary">Add your first assignment</button>}
        >
          Add what you have to hand in. You will get a reminder two days before each due date.
        </EmptyState>
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs
              label="Show"
              value={view}
              onChange={setView}
              options={[
                { value: 'todo', label: 'To do', count: count('todo') },
                { value: 'overdue', label: 'Overdue', count: count('overdue') },
                { value: 'done', label: 'Done', count: count('done') },
                { value: 'all', label: 'All', count: count('all') },
              ]}
            />
            <div className="relative md:w-72">
              <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted" aria-hidden />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search assignments" aria-label="Search assignments" className="input pl-10" />
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="panel px-5 py-8 text-muted">
              {query ? `Nothing here matches "${search.trim()}".` : view === 'todo' ? 'All done. Nothing left to hand in.' : 'Nothing here.'}
            </p>
          ) : (
            <ul className="panel divide-y divide-line">
              {visible.map((assignment) => {
                const isSoon = !assignment.completed && daysUntil(assignment.dueDate) <= 2
                return (
                  <li key={assignment._id} className="flex flex-wrap items-start gap-x-2 px-2 py-3 sm:flex-nowrap sm:px-3">
                    <button onClick={() => toggle(assignment)} aria-pressed={assignment.completed} aria-label={`Mark "${assignment.title}" as done`} className="btn-icon group">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors ${assignment.completed ? 'border-brand bg-brand text-on-brand' : 'border-line-strong group-hover:border-brand'}`}>
                        {assignment.completed && <Check className="h-4 w-4" strokeWidth={3} />}
                      </span>
                    </button>
                    <div className="min-w-0 flex-1 basis-3/4 py-2 sm:basis-0">
                      <h2 className={`break-words text-lg font-semibold leading-snug ${assignment.completed ? 'text-muted line-through' : ''}`}>{assignment.title}</h2>
                      {assignment.description && <p className="mt-1 max-w-prose whitespace-pre-line break-words text-muted">{assignment.description}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <SubjectTag subject={assignment.subject} />
                        <span className="text-sm text-muted">{formatDate(assignment.dueDate)}</span>
                        {!assignment.completed && (
                          <Badge tone={assignment.status === 'Overdue' ? 'danger' : isSoon ? 'warn' : 'neutral'}>{dueLabel(assignment.dueDate)}</Badge>
                        )}
                        {!assignment.completed && assignment.priority === 'High' && <Badge tone="info">High priority</Badge>}
                      </div>
                      {assignment.submissionOriginalName && (
                        <button
                          onClick={() => attempt(() => downloadAssignmentFile(assignment._id, assignment.submissionOriginalName!), 'Could not download the file.')}
                          title={`Download ${assignment.submissionOriginalName}`}
                          className="link mt-2 inline-flex min-h-9 max-w-full items-center gap-2 text-left text-[0.9375rem]"
                        >
                          <Download className="h-4 w-4 shrink-0" aria-hidden />
                          <span className="min-w-0 break-all">{assignment.submissionOriginalName}</span>
                        </button>
                      )}
                    </div>
                    <div className="ml-11 flex sm:ml-0">
                      <label className="btn-icon focus-within:outline focus-within:outline-2 focus-within:outline-brand" title={`Attach your work (up to ${MAX_UPLOAD_MB} MB)`}>
                        <Paperclip className="h-5 w-5" aria-hidden />
                        <input type="file" aria-label={`Attach your work to ${assignment.title}`} className="sr-only" onChange={(event) => attach(assignment, event)} />
                      </label>
                      <button onClick={() => setEditing(assignment)} aria-label={`Edit ${assignment.title}`} className="btn-icon">
                        <Pencil className="h-5 w-5" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      {editing && (
        <AssignmentForm
          assignment={editing === 'new' ? undefined : editing}
          subjects={subjects}
          onSaved={(assignment) => save(assignment, editing === 'new' ? 'Assignment added' : 'Changes saved')}
          onClose={() => setEditing(null)}
          onDelete={() => editing !== 'new' && handleDelete(editing)}
        />
      )}
    </>
  )
}
