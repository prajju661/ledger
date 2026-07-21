import { useState, useEffect, useCallback } from 'react'
import type { ChildHomework } from '@/types'
import toast from 'react-hot-toast'

export function useHomework(active = false) {
  const [homework, setHomework] = useState<ChildHomework[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHomework = useCallback(async () => {
    if (!active) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/homework')
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to load homework.')
      setHomework(json.data || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error fetching homework.')
    } finally {
      setLoading(false)
    }
  }, [active])

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchHomework()
    }, 0)
    return () => clearTimeout(t)
  }, [fetchHomework])

  const addHomework = async (input: {
    subject: string
    title: string
    description?: string | null
    due_date: string
    priority: 'low' | 'medium' | 'high'
  }) => {
    try {
      const res = await fetch('/api/homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to add homework.')
      setHomework(prev => [json.data, ...prev])
      toast.success('Homework added successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add homework.'
      toast.error(msg)
      return false
    }
  }

  const updateHomework = async (id: string, updates: Partial<ChildHomework>) => {
    try {
      const res = await fetch(`/api/homework/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update homework.')
      setHomework(prev => prev.map(h => h.id === id ? json.data : h))
      toast.success('Homework updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update homework.'
      toast.error(msg)
      return false
    }
  }

  const deleteHomework = async (id: string) => {
    try {
      const res = await fetch(`/api/homework/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete homework.')
      setHomework(prev => prev.filter(h => h.id !== id))
      toast.success('Homework deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete homework.'
      toast.error(msg)
      return false
    }
  }

  return {
    homework,
    loading,
    error,
    fetchHomework,
    addHomework,
    updateHomework,
    deleteHomework,
  }
}
