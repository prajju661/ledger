import { useState, useEffect, useCallback } from 'react'
import type { ProfessionalTask } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch tasks')
    return res.json()
  })

export function useProfessionalTasks(active = false) {
  const key = active ? '/api/professional/tasks' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const tasks: ProfessionalTask[] = data?.data ?? []

  const addTask = async (input: {
    title: string
    description?: string | null
    priority: 'low' | 'medium' | 'high'
    due_date: string
  }) => {
    try {
      const res = await fetch('/api/professional/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to add work task.')
      await mutate()
      toast.success('Work task added successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add work task.'
      toast.error(msg)
      return false
    }
  }

  const updateTask = async (id: string, updates: Partial<ProfessionalTask>) => {
    try {
      const res = await fetch(`/api/professional/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update work task.')
      await mutate()
      toast.success('Work task updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update work task.'
      toast.error(msg)
      return false
    }
  }

  const deleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/professional/tasks/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete work task.')
      await mutate()
      toast.success('Work task deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete work task.'
      toast.error(msg)
      return false
    }
  }

  return {
    tasks,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching tasks') : null,
    fetchTasks: mutate,
    addTask,
    updateTask,
    deleteTask,
  }
}
