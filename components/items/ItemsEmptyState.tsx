'use client'

import { motion } from 'framer-motion'
import { BookOpen, PackageSearch, ShoppingBag, Activity, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { fadeInUp } from '@/lib/animations'
import { useTheme } from '@/lib/theme/ThemeProvider'

interface ItemsEmptyStateProps {
  onAddItem: () => void
  isFiltered?: boolean
  query?: string
}

const ROLE_ICONS = {
  child: BookOpen,
  professional: PackageSearch,
  homemaker: ShoppingBag,
  elder: Activity,
}

export function ItemsEmptyState({ onAddItem, isFiltered, query }: ItemsEmptyStateProps) {
  const { theme, userType } = useTheme()
  const primaryColor = theme.colors.primary
  const secondaryColor = theme.colors.secondary

  const EmptyIcon = ROLE_ICONS[userType] || PackageSearch

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center py-24 text-center animate-fadeIn"
    >
      {/* Animated illustration */}
      <motion.div
        className="mb-6 relative"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto transition-all"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}33, ${primaryColor}10)`,
            border: `1px solid ${primaryColor}40`,
            boxShadow: `0 0 40px ${primaryColor}1A`,
          }}
        >
          <EmptyIcon size={36} style={{ color: primaryColor }} />
        </div>
      </motion.div>

      {isFiltered ? (
        <>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No items found</h3>
          <p className="text-sm text-text-secondary max-w-xs">
            {query
              ? `No items matching "${query}". Try a different search term.`
              : 'No items match this filter. Try a different category.'}
          </p>
        </>
      ) : (
        <>
          <h3 className="text-xl font-semibold text-text-primary mb-2">Nothing tracked yet</h3>
          <p className="text-sm text-text-secondary max-w-sm mb-7">
            Start by adding your first item — passport, charger, keys, anything you want to remember the location of.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={onAddItem}
            className="gap-2 cursor-pointer"
            style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
          >
            <Plus size={16} />
            Add Your First Item
          </Button>
        </>
      )}
    </motion.div>
  )
}
