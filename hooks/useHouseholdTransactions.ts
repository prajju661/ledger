import { useState, useEffect, useCallback } from 'react'
import type { HouseholdTransaction } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch transactions')
    return res.json()
  })

export function useHouseholdTransactions(active = false) {
  const key = active ? '/api/homemaker/budget' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const transactions: HouseholdTransaction[] = data?.data ?? []

  const addTransaction = async (input: {
    title: string
    category: string
    amount: number
    date: string
    type: 'income' | 'expense'
  }) => {
    try {
      const res = await fetch('/api/homemaker/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to add transaction.')
      await mutate()
      toast.success('Transaction logged successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add transaction.'
      toast.error(msg)
      return false
    }
  }

  const updateTransaction = async (id: string, updates: Partial<HouseholdTransaction>) => {
    try {
      const res = await fetch(`/api/homemaker/budget/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update transaction.')
      await mutate()
      toast.success('Transaction updated successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update transaction.'
      toast.error(msg)
      return false
    }
  }

  const deleteTransaction = async (id: string) => {
    try {
      const res = await fetch(`/api/homemaker/budget/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete transaction.')
      await mutate()
      toast.success('Transaction deleted successfully!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete transaction.'
      toast.error(msg)
      return false
    }
  }

  return {
    transactions,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching transactions') : null,
    fetchTransactions: mutate,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  }
}
