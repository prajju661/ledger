'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { HouseholdTransaction } from '@/types'

interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    title: string
    category: string
    amount: number
    date: string
    type: 'income' | 'expense'
  }) => Promise<boolean>
  transaction?: HouseholdTransaction | null
}

const CATEGORIES = {
  income: ['Salary / Wages', 'Side Hustle', 'Refunds / Gift', 'Other Income'],
  expense: [
    'Groceries / Food',
    'Utilities / Bills',
    'Rent / Mortgage',
    'Household Supplies',
    'Insurance',
    'Medical',
    'Entertainment',
    'Other Expense',
  ],
} as const

export function TransactionModal({ isOpen, onClose, onSave, transaction }: TransactionModalProps) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (transaction) {
        setTitle(transaction.title)
        setType(transaction.type)
        setCategory(transaction.category)
        setAmount(transaction.amount.toString())
        setDate(transaction.date)
      } else {
        setTitle('')
        setType('expense')
        setCategory(CATEGORIES.expense[0])
        setAmount('')
        setDate(new Date().toISOString().split('T')[0])
      }
    }, 0)
    return () => clearTimeout(t)
  }, [transaction, isOpen])

  // Automatically update category when type toggles to avoid invalid categories
  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType)
    setCategory(CATEGORIES[newType][0])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !category || !amount || !date) return

    const numericAmount = parseFloat(amount)
    if (isNaN(numericAmount) || numericAmount < 0) return

    setSubmitting(true)
    const success = await onSave({
      title: title.trim(),
      category,
      amount: numericAmount,
      date,
      type,
    })
    setSubmitting(false)
    if (success) {
      onClose()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={transaction ? '✏️ Edit Transaction' : '💰 Log Transaction'}
      description={transaction ? 'Update financial entry records.' : 'Record income or expenses for the household.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Transaction Type Selector */}
        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                type === 'expense'
                  ? 'bg-red-500/10 border-red-500/20 text-red-400 font-extrabold shadow-lg shadow-red-500/5'
                  : 'bg-white/[0.02] border-white/[0.04] text-text-secondary hover:text-text-primary'
              }`}
            >
              🔴 Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                type === 'income'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-extrabold shadow-lg shadow-emerald-500/5'
                  : 'bg-white/[0.02] border-white/[0.04] text-text-secondary hover:text-text-primary'
              }`}
            >
              🟢 Income
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Transaction Name / Payee
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Electric Bill, Grocery Outlet, Monthly Salary"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              {CATEGORIES[type].map((cat) => (
                <option key={cat} value={cat} className="bg-bg-surface text-text-primary">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Date
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
