import type { UserType, AccentColor } from '@/types'

export interface WidgetConfig {
  id: string
  type: 'ai-chat' | 'quick-actions' | 'upcoming-routines' | 'recent-activity' | 'insights' | 'role-widget'
  title: string
  description?: string
  icon?: string
  accent?: AccentColor
}

export interface DashboardSectionConfig {
  id: string
  title?: string
  description?: string
  layout: 'grid-3' | 'cols-2' | 'single'
  widgets: WidgetConfig[]
}

export const dashboardConfig: Record<UserType, DashboardSectionConfig[]> = {
  child: [
    {
      id: 'ai-summary',
      layout: 'single',
      widgets: [{ id: 'ai-summary-widget', type: 'ai-chat', title: 'AI Assistant Summary' }],
    },
    {
      id: 'quick-actions',
      title: '⚡ Quick Actions',
      description: 'Create logs, manage items, or sync with your assistant',
      layout: 'single',
      widgets: [{ id: 'quick-actions-widget', type: 'quick-actions', title: 'Quick Actions' }],
    },
    {
      id: 'child-widgets',
      title: '📊 School & Fun Activities',
      description: 'Dynamic panels customized to your profile role',
      layout: 'grid-3',
      widgets: [
        {
          id: 'homework',
          type: 'role-widget',
          title: 'Homework Tracker',
          description: 'Keep track of school assignments, deadlines, and project materials.',
          icon: 'BookOpen',
          accent: 'cyan',
        },
        {
          id: 'study',
          type: 'role-widget',
          title: 'Study Progress',
          description: 'Monitor learning streaks, quiz scores, and subject completions.',
          icon: 'GraduationCap',
          accent: 'indigo',
        },
        {
          id: 'achievements',
          type: 'role-widget',
          title: 'Achievements',
          description: 'Earn badges, unlock study achievements, and share academic milestones.',
          icon: 'Trophy',
          accent: 'amber',
        },
      ],
    },
    {
      id: 'routines-activities',
      layout: 'cols-2',
      widgets: [
        { id: 'upcoming-routines-widget', type: 'upcoming-routines', title: '📅 Upcoming Routines', description: 'Tasks and habits due today' },
        { id: 'recent-activity-widget', type: 'recent-activity', title: '📜 Recent Activity', description: 'Rolling record of completed activities' },
      ],
    },
    {
      id: 'insights',
      title: '💡 AI Insights',
      description: 'Intelligent habits feedback and metrics tracking',
      layout: 'single',
      widgets: [{ id: 'insights-widget', type: 'insights', title: 'Youth Insights' }],
    },
  ],
  professional: [
    {
      id: 'ai-summary',
      layout: 'single',
      widgets: [{ id: 'ai-summary-widget', type: 'ai-chat', title: 'AI Assistant Summary' }],
    },
    {
      id: 'quick-actions',
      title: '⚡ Quick Actions',
      description: 'Create logs, manage items, or sync with your assistant',
      layout: 'single',
      widgets: [{ id: 'quick-actions-widget', type: 'quick-actions', title: 'Quick Actions' }],
    },
    {
      id: 'professional-widgets',
      title: '📊 Workspace & Productivity',
      description: 'Dynamic panels customized to your profile role',
      layout: 'grid-3',
      widgets: [
        {
          id: 'tasks',
          type: 'role-widget',
          title: 'Work Tasks',
          description: 'Track milestones, action items, and project checklists.',
          icon: 'CheckSquare',
          accent: 'indigo',
        },
        {
          id: 'meetings',
          type: 'role-widget',
          title: 'Meetings & Syncs',
          description: 'Sync your daily calendar invitations, notes, and action plans.',
          icon: 'Calendar',
          accent: 'cyan',
        },
        {
          id: 'productivity',
          type: 'role-widget',
          title: 'Productivity Logs',
          description: 'Analyze time distribution, work streaks, and focused session charts.',
          icon: 'BarChart2',
          accent: 'emerald',
        },
      ],
    },
    {
      id: 'routines-activities',
      layout: 'cols-2',
      widgets: [
        { id: 'upcoming-routines-widget', type: 'upcoming-routines', title: '📅 Upcoming Routines', description: 'Tasks and habits due today' },
        { id: 'recent-activity-widget', type: 'recent-activity', title: '📜 Recent Activity', description: 'Rolling record of completed activities' },
      ],
    },
    {
      id: 'insights',
      title: '💡 AI Insights',
      description: 'Intelligent habits feedback and metrics tracking',
      layout: 'single',
      widgets: [{ id: 'insights-widget', type: 'insights', title: 'Performance Insights' }],
    },
  ],
  homemaker: [
    {
      id: 'ai-summary',
      layout: 'single',
      widgets: [{ id: 'ai-summary-widget', type: 'ai-chat', title: 'AI Assistant Summary' }],
    },
    {
      id: 'quick-actions',
      title: '⚡ Quick Actions',
      description: 'Create logs, manage items, or sync with your assistant',
      layout: 'single',
      widgets: [{ id: 'quick-actions-widget', type: 'quick-actions', title: 'Quick Actions' }],
    },
    {
      id: 'homemaker-widgets',
      title: '📊 Home & Household Management',
      description: 'Dynamic panels customized to your profile role',
      layout: 'grid-3',
      widgets: [
        {
          id: 'shopping',
          type: 'role-widget',
          title: 'Shopping Lists',
          description: 'Plan grocery lists, household supplies, and recurring shopping needs.',
          icon: 'ShoppingBag',
          accent: 'emerald',
        },
        {
          id: 'meals',
          type: 'role-widget',
          title: 'Meal Planner',
          description: 'Organize weekly recipes, family ingredients, and daily nutritional logs.',
          icon: 'Utensils',
          accent: 'amber',
        },
        {
          id: 'budget',
          type: 'role-widget',
          title: 'Household Budget',
          description: 'Track shared expenses, bills, cleaning costs, and utility projections.',
          icon: 'DollarSign',
          accent: 'cyan',
        },
      ],
    },
    {
      id: 'routines-activities',
      layout: 'cols-2',
      widgets: [
        { id: 'upcoming-routines-widget', type: 'upcoming-routines', title: '📅 Upcoming Routines', description: 'Tasks and habits due today' },
        { id: 'recent-activity-widget', type: 'recent-activity', title: '📜 Recent Activity', description: 'Rolling record of completed activities' },
      ],
    },
    {
      id: 'insights',
      title: '💡 AI Insights',
      description: 'Intelligent habits feedback and metrics tracking',
      layout: 'single',
      widgets: [{ id: 'insights-widget', type: 'insights', title: 'Household Insights' }],
    },
  ],
  elder: [
    {
      id: 'ai-summary',
      layout: 'single',
      widgets: [{ id: 'ai-summary-widget', type: 'ai-chat', title: 'AI Assistant Summary' }],
    },
    {
      id: 'quick-actions',
      title: '⚡ Quick Actions',
      description: 'Create logs, manage items, or sync with your assistant',
      layout: 'single',
      widgets: [{ id: 'quick-actions-widget', type: 'quick-actions', title: 'Quick Actions' }],
    },
    {
      id: 'elder-widgets',
      title: '📊 Health & Care Panel',
      description: 'Dynamic panels customized to your profile role',
      layout: 'grid-3',
      widgets: [
        {
          id: 'medicine',
          type: 'role-widget',
          title: 'Medication Tracker',
          description: 'Pill times, dosage guides, and pharmacist refill alerts.',
          icon: 'Pill',
          accent: 'amber',
        },
        {
          id: 'health',
          type: 'role-widget',
          title: 'Health Metrics',
          description: 'Log vital parameters: blood pressure, sleep quality, and active heart rates.',
          icon: 'Activity',
          accent: 'emerald',
        },
        {
          id: 'emergency',
          type: 'role-widget',
          title: 'Emergency Contacts',
          description: 'Quick-access numbers, family physician contacts, and instant notification help.',
          icon: 'AlertTriangle',
          accent: 'indigo',
        },
      ],
    },
    {
      id: 'routines-activities',
      layout: 'cols-2',
      widgets: [
        { id: 'upcoming-routines-widget', type: 'upcoming-routines', title: '📅 Upcoming Routines', description: 'Tasks and habits due today' },
        { id: 'recent-activity-widget', type: 'recent-activity', title: '📜 Recent Activity', description: 'Rolling record of completed activities' },
      ],
    },
    {
      id: 'insights',
      title: '💡 AI Insights',
      description: 'Intelligent habits feedback and metrics tracking',
      layout: 'single',
      widgets: [{ id: 'insights-widget', type: 'insights', title: 'Wellness Insights' }],
    },
  ],
}
