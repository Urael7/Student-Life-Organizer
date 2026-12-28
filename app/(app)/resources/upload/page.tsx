'use client'

import { FileText, Upload, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DragEvent, FormEvent, useState } from 'react'
import { useFeedback } from '../../../components/FeedbackProvider'
import { Field, Notice, PageHeader } from '../../../components/ui'
import { createResource, errorMessage } from '@/lib/api'
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from '@/lib/config'
import { formatFileSize } from '@/lib/files'

const CATEGORIES = ['Lecture notes', 'Past exams', 'Study guides', 'Assignments', 'Books', 'Other']

export default function UploadPage() {
  const router = useRouter()
  const { notify } = useFeedback()
  const [files, setFiles] = useState<File[]>([])
  const [visibility, setVisibility] = useState('public')
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')

  const addFiles = (added: FileList) => {
    // Copied now, because the list empties when the input is reset.
    const next = Array.from(added)
    setFiles((current) => [...current, ...next])
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setIsDragging(false)
    addFiles(event.dataTransfer.files)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (files.length === 0) return setError('Choose at least one file.')
    if (files.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) {
      return setError(`These files add up to more than ${MAX_UPLOAD_MB} MB. Remove one or upload them separately.`)
    }

    const data = new FormData(event.currentTarget)
    files.forEach((file) => data.append('files', file))
    setIsUploading(true)
    setError('')
    try {
      await createResource(data)
      notify(files.length === 1 ? 'File uploaded' : `${files.length} files uploaded`)
      router.push('/resources')
    } catch (uploadError) {
      setError(errorMessage(uploadError, 'The upload failed. Check your connection and try again.'))
      setIsUploading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Upload files" />
      <form onSubmit={handleSubmit} className="space-y-5">
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          data-testid="dropzone"
          className={`rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors ${isDragging ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface'}`}
        >
          <Upload className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="mt-3 text-muted">Drop files here, up to {MAX_UPLOAD_MB} MB in total</p>
          <label className="btn btn-secondary mt-4 cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-brand">
            Choose files
            <input
              type="file"
              multiple
              className="sr-only"
              onChange={(event) => {
                if (event.target.files) addFiles(event.target.files)
                event.target.value = ''
              }}
            />
          </label>
        </div>

        {files.length > 0 && (
          <ul className="panel divide-y divide-line">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center gap-3 py-1.5 pl-4 pr-1.5">
                <FileText className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                <span className="min-w-0 flex-1 break-all">{file.name} <span className="text-muted">({formatFileSize(file.size)})</span></span>
                <button type="button" onClick={() => setFiles((current) => current.filter((_, other) => other !== index))} aria-label={`Remove ${file.name}`} className="btn-icon"><X className="h-5 w-5" /></button>
              </li>
            ))}
          </ul>
        )}

        <Field label="Title"><input name="title" maxLength={200} required className="input" /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category">
            <select name="category" className="input">{CATEGORIES.map((name) => <option key={name}>{name}</option>)}</select>
          </Field>
          <Field label="Who can see it">
            <select name="visibility" value={visibility} onChange={(event) => setVisibility(event.target.value)} className="input">
              <option value="public">Everyone on UniMate</option>
              <option value="course">Students in one course</option>
              <option value="private">Only me</option>
            </select>
          </Field>
        </div>
        <Field
          label={visibility === 'course' ? 'Course' : 'Course (optional)'}
          hint={visibility === 'course' ? 'Shared with students who have a class with exactly this name on their schedule.' : undefined}
        >
          <input name="courseCode" maxLength={100} required={visibility === 'course'} className="input" />
        </Field>
        <Field label="Details (optional)"><textarea name="description" rows={3} maxLength={2000} className="input" /></Field>
        <Field label="Tags (optional)" hint="Separate tags with commas."><input name="tags" placeholder="midterm, chapter 4" className="input" /></Field>

        {error && <Notice tone="danger">{error}</Notice>}
        <div className="flex justify-end gap-2">
          <Link href="/resources" className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={isUploading} className="btn btn-primary">{isUploading ? 'Uploading...' : 'Upload files'}</button>
        </div>
      </form>
    </div>
  )
}
