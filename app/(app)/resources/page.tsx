'use client'

import { Download, FileText, FolderOpen, Globe, Lock, Search, Trash2, Upload, Users } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useFeedback } from '../../components/FeedbackProvider'
import { Badge, EmptyState, LoadError, PageHeader, Skeleton } from '../../components/ui'
import { useList } from '../../components/useList'
import { useUser } from '../../components/UserProvider'
import { deleteResource, downloadResourceFile, errorMessage, getResources, Resource } from '@/lib/api'
import { timeAgo } from '@/lib/dates'
import { formatFileSize } from '@/lib/files'

const VISIBILITY = {
  public: { icon: Globe, label: 'Public' },
  course: { icon: Users, label: 'Course only' },
  private: { icon: Lock, label: 'Only you' },
}

export default function ResourcesPage() {
  const { user } = useUser()
  const { notify, confirm } = useFeedback()
  const { items, isLoading, error, reload, put, remove } = useList(getResources, 'Resources could not be loaded.')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const categories = [...new Set(items.map((item) => item.category))].sort()
  const query = search.trim().toLowerCase()
  const visible = items
    .filter((item) => !category || item.category === category)
    .filter((item) => [item.title, item.originalName, item.courseCode, ...item.tags].join(' ').toLowerCase().includes(query))

  const handleDownload = async (item: Resource) => {
    try {
      await downloadResourceFile(item._id, item.originalName)
      put({ ...item, downloads: item.downloads + 1 })
    } catch {
      notify('Could not download the file.', { failed: true })
    }
  }

  const handleDelete = async (item: Resource) => {
    const confirmed = await confirm({ title: 'Delete this file?', body: `"${item.title}" will be removed for everyone.`, action: 'Delete file' })
    if (!confirmed) return
    try {
      await deleteResource(item._id)
      remove(item._id)
      notify('File deleted')
    } catch (deleteError) {
      notify(errorMessage(deleteError, 'Could not delete the file.'), { failed: true })
    }
  }

  return (
    <>
      <PageHeader title="Resources">
        <Link href="/resources/upload" className="btn btn-primary">
          <Upload className="h-5 w-5" aria-hidden />
          Upload file
        </Link>
      </PageHeader>

      {error && <LoadError message={error} onRetry={reload} />}
      {isLoading && <Skeleton />}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState icon={FolderOpen} title="No files yet" action={<Link href="/resources/upload" className="btn btn-primary">Upload the first file</Link>}>
          Keep lecture notes and past papers here. You choose whether a file is public, for one course, or only for you.
        </EmptyState>
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted" aria-hidden />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, course or tag" aria-label="Search files" className="input pl-10" />
            </div>
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category" className="input sm:w-56">
              <option value="">Every category</option>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>

          {visible.length === 0 ? (
            <p className="panel px-5 py-8 text-muted">No files match your search.</p>
          ) : (
            <ul className="panel divide-y divide-line">
              {visible.map((item) => {
                const owner = typeof item.user === 'object' ? item.user : null
                const isMine = (owner?._id ?? item.user) === user?.id
                const { icon: Icon, label } = VISIBILITY[item.visibility]
                return (
                  <li key={item._id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-4 py-4 sm:flex-nowrap sm:px-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-info-soft text-info"><FileText className="h-5 w-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1 basis-1/2">
                      <h2 className="break-words text-lg font-semibold leading-snug">{item.title}</h2>
                      {item.description && <p className="max-w-prose break-words text-muted">{item.description}</p>}
                      <p className="mt-1 break-all text-sm text-muted">{item.originalName} ({formatFileSize(item.fileSize)})</p>
                      <p className="mt-0.5 text-sm text-muted">
                        {isMine ? 'You' : (owner?.name ?? 'A student')}, {timeAgo(item.createdAt).toLowerCase()}. {item.downloads} {item.downloads === 1 ? 'download' : 'downloads'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge tone="brand">{item.category}</Badge>
                        {item.courseCode && <Badge>{item.courseCode}</Badge>}
                        <Badge><Icon className="mr-1.5 h-3.5 w-3.5" aria-hidden />{label}</Badge>
                        {item.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}
                      </div>
                    </div>
                    <div className="ml-12 flex sm:ml-0">
                      <button onClick={() => handleDownload(item)} title="Download" aria-label={`Download ${item.title}`} className="btn-icon"><Download className="h-5 w-5" /></button>
                      {isMine && <button onClick={() => handleDelete(item)} title="Delete" aria-label={`Delete ${item.title}`} className="btn-icon"><Trash2 className="h-5 w-5" /></button>}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </>
  )
}
