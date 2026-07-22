'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { ShoppingItem } from '@/types'

interface ShoppingItemModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    name: string
    category: string
    quantity: string
    notes?: string | null
    purchased?: boolean
  }) => Promise<boolean>
  item?: ShoppingItem | null
}

const CATEGORIES = [
  'Produce',
  'Pantry / Groceries',
  'Dairy & Eggs',
  'Meat & Seafood',
  'Bakery',
  'Beverages',
  'Household / Cleaning',
  'Personal Care',
  'Other',
]

export function ShoppingItemModal({ isOpen, onClose, onSave, item }: ShoppingItemModalProps) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Produce')
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')
  const [purchased, setPurchased] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (item) {
        setName(item.name)
        setCategory(item.category)
        setQuantity(item.quantity)
        setNotes(item.notes || '')
        setPurchased(item.purchased)
      } else {
        setName('')
        setCategory('Produce')
        setQuantity('1')
        setNotes('')
        setPurchased(false)
      }
    }, 0)
    return () => clearTimeout(t)
  }, [item, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !category || !quantity.trim()) return

    setSubmitting(true)
    const success = await onSave({
      name: name.trim(),
      category,
      quantity: quantity.trim(),
      notes: notes.trim() || null,
      purchased,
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
      title={item ? '✏️ Edit Shopping Item' : '🛍️ Add Shopping Item'}
      description={item ? 'Update item quantity or notes.' : 'Add a new item to your shopping list.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Item Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Organic Tomatoes, Dish Soap"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-bg-surface text-text-primary">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Quantity / Size
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 2 bags, 1 liter, 4"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Notes (Optional)
          </label>
          <textarea
            placeholder="Store location, specific brand, or size specifications..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors resize-none"
          />
        </div>

        {item && (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="modal-purchased"
              checked={purchased}
              onChange={(e) => setPurchased(e.target.checked)}
              className="w-4 h-4 rounded border-white/[0.08] bg-bg-elevated text-accent-primary focus:ring-0 focus:ring-offset-0"
            />
            <label htmlFor="modal-purchased" className="text-xs font-bold text-text-primary uppercase tracking-wider cursor-pointer select-none">
              Mark as Purchased
            </label>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Item'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
