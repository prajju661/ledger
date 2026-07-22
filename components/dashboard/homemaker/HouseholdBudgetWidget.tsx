'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, TrendingUp, TrendingDown, DollarSign, Wallet, Sparkles, Lightbulb, AlertCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { TransactionModal } from './TransactionModal'
import { useHouseholdTransactions } from '@/hooks/useHouseholdTransactions'
import { useHomemakerTip } from '@/hooks/useHomemakerTip'
import type { HouseholdTransaction } from '@/types'
import { format, parseISO, startOfMonth } from 'date-fns'

export function HouseholdBudgetWidget() {
  const { transactions, loading, addTransaction, updateTransaction, deleteTransaction } = useHouseholdTransactions(true)
  const { tip, loading: loadingTip } = useHomemakerTip(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<HouseholdTransaction | null>(null)

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px]">
        <div className="animate-pulse space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-6 bg-white/10 rounded w-[45%]" />
            <div className="h-8 bg-white/10 rounded w-[25%]" />
          </div>
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  // Calculations
  const incomeList = transactions.filter((t) => t.type === 'income')
  const expenseList = transactions.filter((t) => t.type === 'expense')

  const totalIncome = incomeList.reduce((acc, curr) => acc + Number(curr.amount), 0)
  const totalExpenses = expenseList.reduce((acc, curr) => acc + Number(curr.amount), 0)
  const remainingBalance = totalIncome - totalExpenses

  // Current calendar month spending
  const thisMonthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd')
  const monthlyExpenses = expenseList
    .filter((t) => t.date >= thisMonthStart)
    .reduce((acc, curr) => acc + Number(curr.amount), 0)

  // Spending progress (e.g. expenses vs income)
  const spendingPercentage = totalIncome > 0 ? Math.min(Math.round((totalExpenses / totalIncome) * 100), 100) : 0

  const handleEdit = (tx: HouseholdTransaction) => {
    setEditingTransaction(tx)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingTransaction(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    title: string
    category: string
    amount: number
    date: string
    type: 'income' | 'expense'
  }) => {
    if (editingTransaction) {
      return await updateTransaction(editingTransaction.id, data)
    } else {
      return await addTransaction(data)
    }
  }

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] glow-cyan">
      <div className="w-full space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-2">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              🪙 Household Budget
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Track collective income, bills & utility costs
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="sm"
            className="rounded-xl flex items-center gap-1 text-[11px] font-bold tracking-wide py-1.5 px-3 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20"
          >
            <Plus size={14} /> Log Tx
          </Button>
        </div>

        {transactions.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <AlertCircle size={32} className="text-text-muted mb-2" />
            <p className="text-sm font-semibold text-text-secondary">No financial records yet.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              Tap the button above to log income or house expenses.
            </p>
          </div>
        ) : (
          <>
            {/* Balance and quick summary */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl text-center">
                <span className="text-[8px] font-bold text-emerald-400 block uppercase tracking-wider">Income</span>
                <span className="text-sm font-extrabold text-white mt-0.5 block">${totalIncome.toFixed(2)}</span>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl text-center">
                <span className="text-[8px] font-bold text-red-400 block uppercase tracking-wider">Expenses</span>
                <span className="text-sm font-extrabold text-white mt-0.5 block">${totalExpenses.toFixed(2)}</span>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl text-center">
                <span className="text-[8px] font-bold text-cyan-400 block uppercase tracking-wider">Balance</span>
                <span className={`text-sm font-extrabold mt-0.5 block ${remainingBalance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ${remainingBalance.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Spending Progress Bar (Expenses vs Income) */}
            <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
              <div className="flex justify-between items-center text-[10px] font-bold text-text-secondary">
                <span>Budget Spent</span>
                <span className={spendingPercentage > 85 ? 'text-red-400 font-extrabold' : 'text-cyan-400'}>
                  {spendingPercentage}%
                </span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    spendingPercentage > 85 ? 'bg-red-400' : spendingPercentage > 50 ? 'bg-warning' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${spendingPercentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[8px] text-text-muted mt-1.5">
                <span>Monthly Spend: ${monthlyExpenses.toFixed(2)}</span>
                <span>Limit = Total Income</span>
              </div>
            </div>

            {/* Recent transactions */}
            <div>
              <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider mb-2">
                Recent Ledger Entries
              </span>
              <div className="space-y-2 max-h-[100px] overflow-y-auto pr-1 custom-scrollbar">
                {transactions.slice(0, 5).map((tx) => {
                  const isInc = tx.type === 'income'
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-2 rounded-xl border border-white/[0.04] bg-white/[0.01]"
                    >
                      <div className="truncate max-w-[65%]">
                        <h4 className="text-xs font-bold text-text-primary truncate">{tx.title}</h4>
                        <div className="flex items-center gap-1.5 text-[9px] text-text-muted mt-0.5">
                          <span className={`px-1 rounded-sm ${isInc ? 'text-emerald-400 bg-emerald-400/5' : 'text-red-400 bg-red-400/5'}`}>
                            {tx.category}
                          </span>
                          <span>•</span>
                          <span>{format(parseISO(tx.date), 'MMM d')}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs font-extrabold ${isInc ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isInc ? '+' : '-'}${tx.amount.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleEdit(tx)}
                            className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all"
                            title="Edit"
                          >
                            <Edit2 size={10} />
                          </button>
                          <button
                            onClick={() => deleteTransaction(tx.id)}
                            className="p-1 rounded bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all"
                            title="Delete"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* AI household tip */}
        {!loadingTip && tip && (
          <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl relative overflow-hidden flex gap-2.5 items-start mt-2">
            <div className="absolute right-0 bottom-0 translate-x-1 translate-y-1 text-emerald-500/10 shrink-0">
              <Sparkles size={48} />
            </div>
            <div className="mt-0.5 p-1 rounded bg-emerald-500/10 text-emerald-400 shrink-0">
              <Lightbulb size={14} className="animate-pulse" />
            </div>
            <div className="space-y-0.5 z-10">
              <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block">
                AI Household Recommendation
              </span>
              <p className="text-[11px] font-medium text-text-primary leading-relaxed">
                {tip}
              </p>
            </div>
          </div>
        )}
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        transaction={editingTransaction}
      />
    </GlassCard>
  )
}
