import { useState } from 'react'
import type { HealthMetric } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch health metrics')
    return res.json()
  })

export function useHealthMetrics(active = false) {
  const key = active ? '/api/elder/metrics' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const metrics: HealthMetric[] = data?.data ?? []

  const addMetric = async (input: {
    metric_type: HealthMetric['metric_type']
    value: string
    date: string
    time: string
    notes?: string | null
  }) => {
    try {
      const res = await fetch('/api/elder/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to log health reading.')
      await mutate()
      toast.success('Health metric logged successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to log health reading.'
      toast.error(msg)
      return false
    }
  }

  const updateMetric = async (id: string, updates: Partial<HealthMetric>) => {
    try {
      const res = await fetch(`/api/elder/metrics/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update health reading.')
      await mutate()
      toast.success('Health record updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update health reading.'
      toast.error(msg)
      return false
    }
  }

  const deleteMetric = async (id: string) => {
    try {
      const res = await fetch(`/api/elder/metrics/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete health reading.')
      await mutate()
      toast.success('Health record deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete health reading.'
      toast.error(msg)
      return false
    }
  }

  return {
    metrics,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching metrics') : null,
    fetchMetrics: mutate,
    addMetric,
    updateMetric,
    deleteMetric,
  }
}
