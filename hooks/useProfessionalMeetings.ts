import { useState, useEffect, useCallback } from 'react'
import type { ProfessionalMeeting } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch meetings')
    return res.json()
  })

export function useProfessionalMeetings(active = false) {
  const key = active ? '/api/professional/meetings' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const meetings: ProfessionalMeeting[] = data?.data ?? []

  const addMeeting = async (input: {
    title: string
    date: string
    time: string
    location?: string | null
    notes?: string | null
  }) => {
    try {
      const res = await fetch('/api/professional/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to schedule meeting.')
      await mutate()
      toast.success('Meeting scheduled successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to schedule meeting.'
      toast.error(msg)
      return false
    }
  }

  const updateMeeting = async (id: string, updates: Partial<ProfessionalMeeting>) => {
    try {
      const res = await fetch(`/api/professional/meetings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update meeting.')
      await mutate()
      toast.success('Meeting updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update meeting.'
      toast.error(msg)
      return false
    }
  }

  const deleteMeeting = async (id: string) => {
    try {
      const res = await fetch(`/api/professional/meetings/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete meeting.')
      await mutate()
      toast.success('Meeting deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete meeting.'
      toast.error(msg)
      return false
    }
  }

  return {
    meetings,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching meetings') : null,
    fetchMeetings: mutate,
    addMeeting,
    updateMeeting,
    deleteMeeting,
  }
}
