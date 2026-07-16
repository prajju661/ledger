'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Loader2, AlertCircle, History, Sparkles } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { SearchResultCard } from './SearchResultCard'

interface SearchResult {
  id: string
  type: 'item' | 'routine' | 'goal' | 'log'
  title: string
  subtitle?: string
  description?: string | null
  date?: string
  accent: 'amber' | 'cyan' | 'indigo' | 'emerald'
}

interface SearchDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function SearchDialog({ isOpen, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<SearchResult[]>([])
  const [recent, setRecent] = useState<string[]>([])
  const [searched, setSearched] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  // Load recent searches from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('lifeledger_recent_searches')
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as string[]
          setTimeout(() => setRecent(parsed), 0)
        } catch {
          // ignore
        }
      }
    }
  }, [isOpen])

  // Focus input on dialog open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  const saveRecentSearch = (searchQuery: string) => {
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    const updated = [trimmed, ...recent.filter((q) => q !== trimmed)].slice(0, 5)
    setRecent(updated)
    localStorage.setItem('lifeledger_recent_searches', JSON.stringify(updated))
  }

  const handleSearch = async (searchQuery: string) => {
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    setQuery(trimmed)
    setLoading(true)
    setError(null)
    setSearched(true)
    saveRecentSearch(trimmed)

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`)
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to perform smart search.')
      }
      setResults(json.data?.results ?? [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    onClose()
    setTimeout(() => {
      setQuery('')
      setResults([])
      setSearched(false)
      setError(null)
    }, 300)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Smart Search"
      description="Ask questions in natural language to find items, routines, activity logs, or goals."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Search Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSearch(query)
          }}
          className="relative flex items-center"
        >
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setError(null)
            }}
            placeholder="e.g., Where are my keys? or What routines are due today?"
            className="w-full rounded-xl bg-white/[0.04] border border-white/[0.10] pl-11 pr-24 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-primary/40 transition-colors"
          />
          <Search size={16} className="absolute left-4 text-text-muted" />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-2 px-4 py-1.5 rounded-lg bg-linear-to-r from-accent-primary to-accent-secondary text-white text-xs font-semibold hover:shadow-lg hover:shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-accent-glow animate-pulse px-1">
              <Sparkles size={12} className="animate-spin-slow" />
              <span>AI is classifying and searching...</span>
            </div>
            {[1, 2].map((n) => (
              <div key={n} className="h-24 rounded-xl border border-white/10 bg-white/5 animate-pulse" />
            ))}
          </div>
        )}

        {/* Error Fallback */}
        {error && (
          <div className="flex items-center gap-2 text-xs text-error/95 px-1 py-2 rounded-lg bg-error/5 border border-error/10">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Results / Empty / Recents */}
        <AnimatePresence mode="wait">
          {!loading && !error && (
            <motion.div
              key={searched ? 'results' : 'recents'}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {searched ? (
                results.length > 0 ? (
                  // Results list
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1 px-1">
                      Search Results ({results.length})
                    </div>
                    {results.map((res) => (
                      <SearchResultCard key={res.id} result={res} />
                    ))}
                  </div>
                ) : (
                  // Empty state
                  <div className="text-center py-8 border border-dashed border-white/[0.08] rounded-xl bg-white/[0.01]">
                    <p className="text-sm text-text-secondary font-medium">
                      No matching information found.
                    </p>
                    <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
                      AI classified this intent, but no database records matched your search filters.
                    </p>
                  </div>
                )
              ) : (
                // Recent searches
                recent.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted px-1 flex items-center gap-1.5">
                      <History size={12} />
                      Recent Searches
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recent.map((q) => (
                        <button
                          key={q}
                          onClick={() => handleSearch(q)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12] text-xs text-text-secondary hover:text-text-primary transition-all cursor-pointer select-none"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  )
}
