'use client'

import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { Avatar } from '@/components/ui/Avatar'
import { fadeInDown } from '@/lib/animations'
import { RoleIllustration } from '@/components/theme/RoleTheme'

interface DashboardHeaderProps {
  name: string
  avatarUrl?: string | null
}

export function DashboardHeader({ name, avatarUrl }: DashboardHeaderProps) {
  const getGreetingText = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good Morning'
    if (h < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <motion.div
      variants={fadeInDown}
      initial="hidden"
      animate="visible"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass rounded-2xl border border-white/[0.08] shadow-lg w-full bg-white/[0.01]"
    >
      <div className="flex items-center gap-4">
        <Avatar
          name={name}
          src={avatarUrl}
          size={54}
          className="border-2 border-accent-primary/20 shadow-lg"
        />
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-text-primary tracking-tight">
            {getGreetingText()}, <span className="gradient-text">{name}</span> 👋
          </h1>
          <p className="text-xs md:text-sm text-text-secondary mt-1">
            Let&apos;s see what we can accomplish today.
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-5 shrink-0">
        <RoleIllustration className="hidden md:block opacity-40 hover:opacity-80 transition-opacity duration-300 pointer-events-none" />
        <div className="flex flex-col items-start sm:items-end justify-center">
          <span className="text-[10px] font-semibold tracking-wider text-text-muted uppercase">Today&apos;s Date</span>
          <span className="text-sm font-bold text-text-secondary">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
