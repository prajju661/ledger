import type { UserType, AccentColor } from '@/types'

// ── Action Types ───────────────────────────────────────────────────────────────

/** Navigate to the AI chat page with a pre-filled prompt. */
interface AIAction {
  action: 'ai'
  aiPrompt: string
}

/** Open an existing modal (item / routine / goal / search). */
interface ModalAction {
  action: 'modal'
  modal: 'item' | 'routine' | 'goal' | 'search'
}

/** Navigate to an in-app page. */
interface NavigateAction {
  action: 'navigate'
  href: string
}

export type QuickActionConfig = {
  id: string
  title: string
  description: string
  /** Lucide icon name — resolved in ActionCard */
  icon: string
  accent: AccentColor
} & (AIAction | ModalAction | NavigateAction)

// ── Per-role configurations ────────────────────────────────────────────────────

export const quickActionsConfig: Record<UserType, QuickActionConfig[]> = {
  child: [
    {
      id: 'plan-study',
      title: 'Plan Study Day',
      description: 'Build a fun study schedule for today.',
      icon: 'BookOpen',
      accent: 'emerald',
      action: 'ai',
      aiPrompt: 'Help me plan a fun and productive study day schedule for today as a student.',
    },
    {
      id: 'homework-help',
      title: 'Homework Help',
      description: 'Get AI help with any school subject.',
      icon: 'GraduationCap',
      accent: 'cyan',
      action: 'ai',
      aiPrompt: 'I need help with my homework. Can you guide me step by step?',
    },
    {
      id: 'ask-ai',
      title: 'Ask AI',
      description: 'Chat with your AI learning assistant.',
      icon: 'Bot',
      accent: 'indigo',
      action: 'navigate',
      href: '/dashboard/ai-chat',
    },
    {
      id: 'add-homework',
      title: 'Add Homework',
      description: 'Log a new homework task or assignment.',
      icon: 'PlusCircle',
      accent: 'amber',
      action: 'modal',
      modal: 'routine',
    },
    {
      id: 'smart-search',
      title: 'Smart Search',
      description: 'Search items, routines, and goals with AI.',
      icon: 'Search',
      accent: 'cyan',
      action: 'modal',
      modal: 'search',
    },
  ],

  professional: [
    {
      id: 'plan-work',
      title: 'Plan Work Day',
      description: 'Build a focused, prioritized work schedule.',
      icon: 'CalendarDays',
      accent: 'indigo',
      action: 'ai',
      aiPrompt: 'Help me plan a highly productive work day. Prioritize the most impactful tasks and suggest focused time blocks.',
    },
    {
      id: 'create-task',
      title: 'Create Task',
      description: 'Add a new work routine or recurring task.',
      icon: 'CheckSquare',
      accent: 'emerald',
      action: 'modal',
      modal: 'routine',
    },
    {
      id: 'set-goal',
      title: 'Set a Goal',
      description: 'Define a professional milestone with AI.',
      icon: 'Target',
      accent: 'amber',
      action: 'modal',
      modal: 'goal',
    },
    {
      id: 'ai-assistant',
      title: 'AI Assistant',
      description: 'Open your AI productivity assistant.',
      icon: 'Bot',
      accent: 'cyan',
      action: 'navigate',
      href: '/dashboard/ai-chat',
    },
    {
      id: 'smart-search',
      title: 'Smart Search',
      description: 'Search items, routines, and goals with AI.',
      icon: 'Search',
      accent: 'cyan',
      action: 'modal',
      modal: 'search',
    },
  ],

  homemaker: [
    {
      id: 'plan-household',
      title: 'Plan Household Day',
      description: 'Organise chores, errands, and household tasks.',
      icon: 'Home',
      accent: 'emerald',
      action: 'ai',
      aiPrompt: 'Help me plan a well-organised and efficient household day, including chores, errands, and family tasks.',
    },
    {
      id: 'shopping-planner',
      title: 'Shopping Planner',
      description: 'Build a smart shopping list with AI.',
      icon: 'ShoppingBag',
      accent: 'amber',
      action: 'ai',
      aiPrompt: 'Help me build a comprehensive and organised grocery and household shopping list for this week.',
    },
    {
      id: 'meal-planning',
      title: 'Meal Planning',
      description: 'Plan balanced weekly meals with AI help.',
      icon: 'Utensils',
      accent: 'cyan',
      action: 'ai',
      aiPrompt: 'Help me plan balanced and budget-friendly meals for the week. Include breakfast, lunch, and dinner ideas.',
    },
    {
      id: 'ai-assistant',
      title: 'AI Assistant',
      description: 'Chat with your home management assistant.',
      icon: 'Bot',
      accent: 'indigo',
      action: 'navigate',
      href: '/dashboard/ai-chat',
    },
    {
      id: 'smart-search',
      title: 'Smart Search',
      description: 'Search items, routines, and goals with AI.',
      icon: 'Search',
      accent: 'cyan',
      action: 'modal',
      modal: 'search',
    },
  ],

  elder: [
    {
      id: 'health-plan',
      title: 'Daily Health Plan',
      description: 'Plan a calm, healthy day with reminders.',
      icon: 'Heart',
      accent: 'emerald',
      action: 'ai',
      aiPrompt: 'Help me plan a gentle and healthy daily routine, including medication reminders, light exercise, and rest periods.',
    },
    {
      id: 'medicine-reminder',
      title: 'Medicine Reminder',
      description: 'Set up a medication routine reminder.',
      icon: 'Pill',
      accent: 'amber',
      action: 'ai',
      aiPrompt: 'Help me set up a medication reminder routine. I will describe my medicines and you can suggest a safe schedule.',
    },
    {
      id: 'emergency-contacts',
      title: 'Emergency Contacts',
      description: 'View and manage emergency contact items.',
      icon: 'AlertTriangle',
      accent: 'cyan',
      action: 'navigate',
      href: '/dashboard/items',
    },
    {
      id: 'ai-assistant',
      title: 'AI Assistant',
      description: 'Chat warmly with your personal AI guide.',
      icon: 'Bot',
      accent: 'indigo',
      action: 'navigate',
      href: '/dashboard/ai-chat',
    },
    {
      id: 'smart-search',
      title: 'Smart Search',
      description: 'Search items, routines, and goals with AI.',
      icon: 'Search',
      accent: 'cyan',
      action: 'modal',
      modal: 'search',
    },
  ],
}
