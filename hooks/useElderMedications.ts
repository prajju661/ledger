import { useState } from 'react'
import type { ElderMedication } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch medications')
    return res.json()
  })

export function useElderMedications(active = false) {
  const key = active ? '/api/elder/medications' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const medications: ElderMedication[] = data?.data ?? []

  const addMedication = async (input: {
    name: string
    dosage: string
    frequency: string
    morning: boolean
    afternoon: boolean
    evening: boolean
    night: boolean
    reminder_time: string
    start_date: string
    end_date?: string | null
    notes?: string | null
  }) => {
    try {
      const res = await fetch('/api/elder/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to add medication.')
      await mutate()
      toast.success('Medication added successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add medication.'
      toast.error(msg)
      return false
    }
  }

  const updateMedication = async (id: string, updates: Partial<ElderMedication>) => {
    try {
      const res = await fetch(`/api/elder/medications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update medication.')
      await mutate()
      toast.success('Medication updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update medication.'
      toast.error(msg)
      return false
    }
  }

  const deleteMedication = async (id: string) => {
    try {
      const res = await fetch(`/api/elder/medications/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete medication.')
      await mutate()
      toast.success('Medication deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete medication.'
      toast.error(msg)
      return false
    }
  }

  const takeMedication = async (med: ElderMedication, period: 'Morning' | 'Afternoon' | 'Evening' | 'Night') => {
    try {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Taken: ${med.name} (${period})`,
          category: 'Medication',
          notes: `medication_id:${med.id}`,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to log medication intake.')
      toast.success(`${med.name} (${period}) intake logged!`)
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to log intake.'
      toast.error(msg)
      return false
    }
  }

  return {
    medications,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching medications') : null,
    fetchMedications: mutate,
    addMedication,
    updateMedication,
    deleteMedication,
    takeMedication,
  }
}
