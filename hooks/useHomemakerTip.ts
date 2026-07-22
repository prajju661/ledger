import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch household tip')
    return res.json()
  })

export function useHomemakerTip(active = false) {
  const key = active ? '/api/homemaker/tip' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 60000, // dedupe duplicate calls within 60s
  })

  const tip: string = data?.data?.tip ?? 'Plan meals for the next three days.'

  return {
    tip,
    loading: isLoading,
    error: error ? (error.message || 'Error fetching tip') : null,
    refreshTip: mutate,
  }
}
