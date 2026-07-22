import { useState, useEffect, useCallback } from 'react'
import type { ShoppingItem } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch shopping items')
    return res.json()
  })

export function useShoppingLists(active = false) {
  const key = active ? '/api/homemaker/shopping' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const items: ShoppingItem[] = data?.data ?? []

  const addShoppingItem = async (input: {
    name: string
    category: string
    quantity: string
    notes?: string | null
  }) => {
    try {
      const res = await fetch('/api/homemaker/shopping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to add shopping item.')
      await mutate()
      toast.success('Shopping item added successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add shopping item.'
      toast.error(msg)
      return false
    }
  }

  const updateShoppingItem = async (id: string, updates: Partial<ShoppingItem>) => {
    try {
      const res = await fetch(`/api/homemaker/shopping/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update shopping item.')
      await mutate()
      toast.success('Shopping item updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update shopping item.'
      toast.error(msg)
      return false
    }
  }

  const deleteShoppingItem = async (id: string) => {
    try {
      const res = await fetch(`/api/homemaker/shopping/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete shopping item.')
      await mutate()
      toast.success('Shopping item deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete shopping item.'
      toast.error(msg)
      return false
    }
  }

  return {
    items,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching items') : null,
    fetchItems: mutate,
    addShoppingItem,
    updateShoppingItem,
    deleteShoppingItem,
  }
}
