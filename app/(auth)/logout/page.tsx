'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { Notice } from '../../components/ui'
import { useUser } from '../../components/UserProvider'
import { api } from '@/lib/api'

export default function LogoutPage() {
  const { setUser } = useUser()
  const [state, setState] = useState<'busy' | 'done' | 'failed'>('busy')

  const logOut = useCallback(async () => {
    setState('busy')
    try {
      await api.post('/auth/logout')
      setUser(null)
      setState('done')
    } catch {
      setState('failed')
    }
  }, [setUser])

  useEffect(() => {
    logOut()
  }, [logOut])

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">
        {state === 'done' ? 'You are logged out' : state === 'busy' ? 'Logging out...' : 'You are still logged in'}
      </h1>
      {state === 'done' && <Link href="/login" className="btn btn-primary w-full">Log in again</Link>}
      {state === 'failed' && (
        <>
          <Notice tone="danger">Could not log you out. Check your connection and try again.</Notice>
          <button onClick={logOut} className="btn btn-primary w-full">Try again</button>
        </>
      )}
    </div>
  )
}
