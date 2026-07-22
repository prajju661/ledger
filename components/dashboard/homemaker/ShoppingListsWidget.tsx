'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, CheckCircle2, Circle, AlertCircle, ShoppingBag } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { ShoppingItemModal } from './ShoppingItemModal'
import { useShoppingLists } from '@/hooks/useShoppingLists'
import type { ShoppingItem } from '@/types'

export function ShoppingListsWidget() {
  const { items, loading, addShoppingItem, updateShoppingItem, deleteShoppingItem } = useShoppingLists(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null)
  const [filterType, setFilterType] = useState<'all' | 'remaining' | 'purchased'>('all')

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px]">
        <div className="animate-pulse space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-6 bg-white/10 rounded w-[45%]" />
            <div className="h-8 bg-white/10 rounded w-[25%]" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div className="h-10 bg-white/5 rounded" />
            <div className="h-10 bg-white/5 rounded" />
            <div className="h-10 bg-white/5 rounded" />
            <div className="h-10 bg-white/5 rounded" />
          </div>
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const purchasedItems = items.filter((item) => item.purchased)
  const remainingItems = items.filter((item) => !item.purchased)
  const totalCount = items.length
  const completionPercentage = totalCount > 0 ? Math.round((purchasedItems.length / totalCount) * 100) : 0

  const handleEdit = (item: ShoppingItem) => {
    setEditingItem(item)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingItem(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    name: string
    category: string
    quantity: string
    notes?: string | null
    purchased?: boolean
  }) => {
    if (editingItem) {
      return await updateShoppingItem(editingItem.id, data)
    } else {
      return await addShoppingItem(data)
    }
  }

  const togglePurchased = async (item: ShoppingItem) => {
    await updateShoppingItem(item.id, { purchased: !item.purchased })
  }

  const getFilteredItems = () => {
    if (filterType === 'remaining') return remainingItems
    if (filterType === 'purchased') return purchasedItems
    return items
  }

  const filteredItems = getFilteredItems()

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] glow-emerald">
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              🛍️ Shopping List
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Track household supplies and groceries
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="sm"
            className="rounded-xl flex items-center gap-1 text-[11px] font-bold tracking-wide py-1.5 px-3 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20"
          >
            <Plus size={14} /> Add Shopping Item
          </Button>
        </div>

        {/* Stats Grid */}
        {totalCount > 0 && (
          <div className="grid grid-cols-4 gap-2 mb-5">
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Total</span>
              <span className="text-sm font-bold text-text-primary">{totalCount}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Remaining</span>
              <span className="text-sm font-bold text-indigo-400">{remainingItems.length}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Got</span>
              <span className="text-sm font-bold text-emerald-400">{purchasedItems.length}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Got %</span>
              <span className="text-sm font-bold text-cyan-400">{completionPercentage}%</span>
            </div>
          </div>
        )}

        {/* Filter Controls */}
        <div className="flex gap-1.5 border-b border-white/5 pb-2 mb-4">
          <button
            onClick={() => setFilterType('all')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              filterType === 'all'
                ? 'bg-white/10 text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            All ({totalCount})
          </button>
          <button
            onClick={() => setFilterType('remaining')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              filterType === 'remaining'
                ? 'bg-indigo-500/10 text-indigo-400'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Remaining ({remainingItems.length})
          </button>
          <button
            onClick={() => setFilterType('purchased')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              filterType === 'purchased'
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Got ({purchasedItems.length})
          </button>
        </div>

        {/* Shopping list items */}
        {filteredItems.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <AlertCircle size={32} className="text-text-muted mb-2" />
            <p className="text-sm font-semibold text-text-secondary">No shopping items.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              {filterType === 'remaining'
                ? 'All shopping items purchased!'
                : filterType === 'purchased'
                ? 'No items purchased yet.'
                : 'Tap the button above to add your first shopping list item!'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredItems.map((item) => {
              const isGot = item.purchased
              return (
                <div
                  key={item.id}
                  className={`flex items-start justify-between p-3 rounded-xl border transition-all duration-300 ${
                    isGot
                      ? 'bg-emerald-500/5 border-emerald-500/10 opacity-70'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 max-w-[70%]">
                    <button
                      onClick={() => togglePurchased(item)}
                      className="mt-0.5 text-text-secondary hover:text-emerald-400 transition-colors shrink-0"
                    >
                      {isGot ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : (
                        <Circle size={16} className="text-text-muted" />
                      )}
                    </button>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] px-1.5 py-0.5 font-bold uppercase rounded border text-emerald-400 bg-emerald-400/10 border-emerald-400/20">
                          {item.quantity}
                        </span>
                        <span className="text-[10px] font-bold text-accent-glow uppercase tracking-wider">
                          {item.category}
                        </span>
                      </div>
                      <h4
                        className={`text-xs font-bold mt-1 text-text-primary truncate ${
                          isGot ? 'line-through text-text-muted' : ''
                        }`}
                      >
                        {item.name}
                      </h4>
                      {item.notes && (
                        <p className="text-[10px] text-text-secondary truncate mt-0.5">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all duration-200"
                      title="Edit"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => deleteShoppingItem(item.id)}
                      className="p-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all duration-200"
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <ShoppingItemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        item={editingItem}
      />
    </GlassCard>
  )
}
