import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch wellness recommendation')
    return res.json()
  })

export function useElderRecommendation(active = false) {
  const key = active ? '/api/elder/recommendation' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 60000, // dedupe duplicate calls within 60s
  })

  const tip: string = data?.data?.tip ?? 'Remember to stay hydrated today and take a short walk after breakfast.'

  return {
    tip,
    loading: isLoading,
    error: error ? (error.message || 'Error fetching wellness recommendation') : null,
    refreshRecommendation: mutate,
  }
}
