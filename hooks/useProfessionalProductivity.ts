import useSWR from 'swr'
import type { ProductivityStats } from '@/types'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch productivity metrics')
    return res.json()
  })

export function useProfessionalProductivity(active = false) {
  const key = active ? '/api/professional/productivity' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher, {
    // Analytics/recommendation cache rules
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 10000, // dedupe duplicate calls within 10s
  })

  const stats: ProductivityStats | null = data?.data ?? null

  return {
    stats,
    loading: isLoading,
    error: error ? (error.message || 'Error fetching metrics') : null,
    refresh: mutate,
  }
}
