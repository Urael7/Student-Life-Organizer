'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChangeEvent, FormEvent, useState } from 'react'
import { useFeedback } from '../../../components/FeedbackProvider'
import { Field, formText, Notice, PageHeader, Skeleton } from '../../../components/ui'
import { useUser } from '../../../components/UserProvider'
import { errorMessage, updateProfile } from '@/lib/api'
import { MAX_UPLOAD_MB } from '@/lib/config'

const FIELDS = ['name', 'email', 'phone', 'major', 'year', 'studentId', 'dateOfBirth', 'address', 'bio'] as const

export default function EditProfilePage() {
  const router = useRouter()
  const { user, avatarSrc, setUser, handleAvatarUpload } = useUser()
  const { notify } = useFeedback()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  if (!user) {
    return (
      <>
        <PageHeader title="Edit profile" />
        <Skeleton />
      </>
    )
  }

  const changePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      await handleAvatarUpload(file)
      notify('Photo updated')
    } catch (uploadError) {
      notify(errorMessage(uploadError, 'Could not upload the photo.'), { failed: true })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setIsSaving(true)
    setError('')
    try {
      setUser(await updateProfile(Object.fromEntries(FIELDS.map((name) => [name, formText(data, name)]))))
      notify('Profile saved')
      router.push('/profile')
    } catch (saveError) {
      setError(errorMessage(saveError, 'Could not save your profile. Check your connection and try again.'))
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Edit profile" />
      <div className="mb-8 flex flex-wrap items-center gap-5">
        <img src={avatarSrc} alt="Your photo" className="h-20 w-20 rounded-2xl object-cover" />
        <div>
          <label className="btn btn-secondary cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-brand">
            Change photo
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={changePhoto} className="sr-only" />
          </label>
          <p className="mt-1.5 text-sm text-muted">JPEG, PNG, WebP or GIF, up to {MAX_UPLOAD_MB} MB</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Full name"><input name="name" defaultValue={user.name} autoComplete="name" maxLength={100} required className="input" /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email"><input type="email" name="email" defaultValue={user.email} autoComplete="email" required className="input" /></Field>
          <Field label="Phone"><input type="tel" name="phone" defaultValue={user.phone} autoComplete="tel" maxLength={30} className="input" /></Field>
          <Field label="Field of study"><input name="major" defaultValue={user.major} maxLength={100} className="input" /></Field>
          <Field label="Year"><input name="year" defaultValue={user.year} placeholder="3rd year" maxLength={50} className="input" /></Field>
          <Field label="Student ID"><input name="studentId" defaultValue={user.studentId} maxLength={50} className="input" /></Field>
          <Field label="Date of birth"><input type="date" name="dateOfBirth" defaultValue={user.dateOfBirth} className="input" /></Field>
        </div>
        <Field label="Address"><input name="address" defaultValue={user.address} autoComplete="street-address" maxLength={300} className="input" /></Field>
        <Field label="About you"><textarea name="bio" defaultValue={user.bio} rows={4} maxLength={1000} className="input" /></Field>
        {error && <Notice tone="danger">{error}</Notice>}
        <div className="flex justify-end gap-2">
          <Link href="/profile" className="btn btn-secondary">Cancel</Link>
          <button type="submit" disabled={isSaving} className="btn btn-primary">{isSaving ? 'Saving...' : 'Save profile'}</button>
        </div>
      </form>
    </div>
  )
}
