'use client'

import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@/lib/api'

/** Loads a list once and keeps it in step with later edits. `load` must be stable. */
export function useList<T extends { _id: string }>(load: () => Promise<T[]>, failure: string) {
  const [items, setItems] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      setItems(await load())
    } catch (loadError) {
      setError(errorMessage(loadError, failure))
    } finally {
      setIsLoading(false)
    }
  }, [load, failure])

  useEffect(() => {
    reload()
  }, [reload])

  /** Replaces the item with the same id, or adds it to the top. */
  const put = useCallback((item: T) => {
    setItems((current) =>
      current.some((other) => other._id === item._id)
        ? current.map((other) => (other._id === item._id ? item : other))
        : [item, ...current]
    )
  }, [])

  const remove = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item._id !== id))
  }, [])

  return { items, setItems, isLoading, error, reload, put, remove }
}
