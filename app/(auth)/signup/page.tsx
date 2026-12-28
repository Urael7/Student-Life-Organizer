'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthForm from '../../components/AuthForm'
import { Field, FormError, formText } from '../../components/ui'
import { useUser } from '../../components/UserProvider'
import { api, UserProfile } from '@/lib/api'
import { PASSWORD_HINT } from '@/lib/config'

export default function SignupPage() {
  const router = useRouter()
  const { setUser } = useUser()

  const handleSubmit = async (data: FormData) => {
    const password = String(data.get('password'))
    if (password !== data.get('confirmPassword')) throw new FormError('The two passwords do not match.')
    const response = await api.post<{ user: UserProfile }>('/auth/signup', {
      name: formText(data, 'name'),
      email: formText(data, 'email'),
      password,
    })
    setUser(response.data.user)
    router.push('/dashboard')
  }

  return (
    <AuthForm
      title="Create your account"
      submitLabel="Create account"
      busyLabel="Creating account..."
      onSubmit={handleSubmit}
      footer={<>Already have an account? <Link href="/login" className="link">Log in</Link></>}
    >
      <Field label="Full name"><input name="name" autoComplete="name" maxLength={100} required className="input" /></Field>
      <Field label="Email"><input type="email" name="email" autoComplete="email" required className="input" /></Field>
      <Field label="Password" hint={PASSWORD_HINT}><input type="password" name="password" autoComplete="new-password" minLength={8} required className="input" /></Field>
      <Field label="Repeat password"><input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required className="input" /></Field>
    </AuthForm>
  )
}
