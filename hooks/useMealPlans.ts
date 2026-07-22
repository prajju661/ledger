import { useState, useEffect, useCallback } from 'react'
import type { MealPlan } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Failed to fetch meal plans')
    return res.json()
  })

export function useMealPlans(active = false) {
  const key = active ? '/api/homemaker/meals' : null
  const { data, error, isLoading, mutate } = useSWR(key, fetcher)

  const meals: MealPlan[] = data?.data ?? []

  const addMeal = async (input: {
    title: string
    description?: string | null
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  }) => {
    try {
      const res = await fetch('/api/homemaker/meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to add meal plan.')
      await mutate()
      toast.success('Meal added to plan!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add meal plan.'
      toast.error(msg)
      return false
    }
  }

  const updateMeal = async (id: string, updates: Partial<MealPlan>) => {
    try {
      const res = await fetch(`/api/homemaker/meals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to update meal plan.')
      await mutate()
      toast.success('Meal plan updated!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update meal plan.'
      toast.error(msg)
      return false
    }
  }

  const deleteMeal = async (id: string) => {
    try {
      const res = await fetch(`/api/homemaker/meals/${id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete meal plan.')
      await mutate()
      toast.success('Meal removed from plan!')
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete meal plan.'
      toast.error(msg)
      return false
    }
  }

  return {
    meals,
    loading: isLoading && !data,
    error: error ? (error.message || 'Error fetching meal plans') : null,
    fetchMeals: mutate,
    addMeal,
    updateMeal,
    deleteMeal,
  }
}
