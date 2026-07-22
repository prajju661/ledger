'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, Clock, Activity, ArrowUpRight, ArrowDownRight, MoveRight, Heart, Sparkles, Lightbulb, AlertCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { HealthMetricModal } from './HealthMetricModal'
import { useHealthMetrics } from '@/hooks/useHealthMetrics'
import { useElderRecommendation } from '@/hooks/useElderRecommendation'
import type { HealthMetric } from '@/types'
import { format, parseISO, subDays, startOfDay } from 'date-fns'

const METRIC_TABS = [
  { value: 'blood_pressure', label: '🩸 Blood Pressure', unit: 'mmHg' },
  { value: 'heart_rate', label: '💓 Heart Rate', unit: 'bpm' },
  { value: 'blood_sugar', label: '🍬 Blood Sugar', unit: 'mg/dL' },
  { value: 'weight', label: '⚖️ Weight', unit: 'kg' },
  { value: 'sleep_hours', label: '💤 Sleep', unit: 'hours' },
  { value: 'water_intake', label: '💧 Water', unit: 'glasses' },
  { value: 'mood', label: '😊 Mood', unit: '' },
  { value: 'energy_level', label: '⚡ Energy', unit: 'score' },
] as const

export function ElderHealthMetricsWidget() {
  const { metrics, loading, addMetric, updateMetric, deleteMetric } = useHealthMetrics(true)
  const { tip, loading: loadingTip } = useElderRecommendation(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMetric, setEditingMetric] = useState<HealthMetric | null>(null)
  const [activeTab, setActiveTab] = useState<HealthMetric['metric_type']>('blood_pressure')

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px] theme-elder">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-white/10 rounded w-[45%]" />
          <div className="h-20 bg-white/5 rounded" />
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const selectedTabObj = METRIC_TABS.find((t) => t.value === activeTab) || METRIC_TABS[0]

  // Filter metrics for the active tab
  const typeMetrics = metrics.filter((m) => m.metric_type === activeTab)

  const latestReading = typeMetrics[0] || null
  const previousReading = typeMetrics[1] || null

  // 7-day average and trend calculations done locally
  const sevenDaysAgo = subDays(startOfDay(new Date()), 7)
  const last7DaysMetrics = typeMetrics.filter((m) => parseISO(m.date) >= sevenDaysAgo)

  // 1. Helper to extract BP values
  const parseBP = (valStr: string) => {
    const parts = valStr.split('/')
    const sys = parseInt(parts[0], 10)
    const dia = parseInt(parts[1], 10)
    return { sys: isNaN(sys) ? 0 : sys, dia: isNaN(dia) ? 0 : dia }
  }

  // 2. Average calculations
  let averageDisplay = 'None'
  if (last7DaysMetrics.length > 0) {
    if (activeTab === 'blood_pressure') {
      let totalSys = 0
      let totalDia = 0
      let count = 0
      last7DaysMetrics.forEach((m) => {
        const bp = parseBP(m.value)
        if (bp.sys > 0 && bp.dia > 0) {
          totalSys += bp.sys
          totalDia += bp.dia
          count++
        }
      })
      if (count > 0) {
        averageDisplay = `${Math.round(totalSys / count)}/${Math.round(totalDia / count)}`
      }
    } else if (activeTab === 'mood') {
      // Find most frequent mood
      const moodsCount: Record<string, number> = {}
      last7DaysMetrics.forEach((m) => {
        const val = m.value.trim()
        moodsCount[val] = (moodsCount[val] || 0) + 1
      })
      let peakMood = 'None'
      let maxCount = 0
      Object.entries(moodsCount).forEach(([mood, count]) => {
        if (count > maxCount) {
          maxCount = count
          peakMood = mood
        }
      })
      averageDisplay = peakMood
    } else {
      const sum = last7DaysMetrics.reduce((acc, curr) => acc + parseFloat(curr.value || '0'), 0)
      const avg = sum / last7DaysMetrics.length
      averageDisplay = String(parseFloat(avg.toFixed(1)))
    }
  }

  // 3. Trend indicators
  const getTrend = () => {
    if (!latestReading || !previousReading) return 'stable'
    
    if (activeTab === 'blood_pressure') {
      const latestSys = parseBP(latestReading.value).sys
      const prevSys = parseBP(previousReading.value).sys
      if (latestSys > prevSys) return 'up'
      if (latestSys < prevSys) return 'down'
      return 'stable'
    }

    if (activeTab === 'mood') {
      return 'stable'
    }

    const latestVal = parseFloat(latestReading.value)
    const prevVal = parseFloat(previousReading.value)
    if (isNaN(latestVal) || isNaN(prevVal)) return 'stable'
    if (latestVal > prevVal) return 'up'
    if (latestVal < prevVal) return 'down'
    return 'stable'
  }

  const trend = getTrend()

  const handleEdit = (metric: HealthMetric) => {
    setEditingMetric(metric)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingMetric(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    metric_type: HealthMetric['metric_type']
    value: string
    date: string
    time: string
    notes?: string | null
  }) => {
    if (editingMetric) {
      return await updateMetric(editingMetric.id, data)
    } else {
      return await addMetric(data)
    }
  }

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] theme-elder glow-emerald">
      <div className="w-full space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-text-primary flex items-center gap-2">
              📊 Health Metrics
            </h3>
            <p className="text-sm text-text-secondary mt-0.5">
              Log daily readings & track averages
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="lg"
            className="rounded-2xl flex items-center gap-1.5 text-sm font-black py-2.5 px-4 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20 border-white/10"
          >
            <Plus size={16} /> Log Metric
          </Button>
        </div>

        {/* Scrollable Metric Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 border-b border-white/5 custom-scrollbar">
          {METRIC_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`text-xs px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                activeTab === tab.value
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold'
                  : 'bg-white/[0.02] border border-white/10 text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {metrics.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <AlertCircle size={32} className="text-text-secondary mb-2" />
            <p className="text-base font-bold text-text-primary">No health records yet.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              Tap the button above to log your first health reading.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Analytics Summary */}
            {latestReading ? (
              <div className="grid grid-cols-3 gap-2.5">
                {/* Latest reading */}
                <div className="bg-white/[0.02] border border-white/10 p-3 rounded-2xl">
                  <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider">Latest</span>
                  <span className="text-lg font-black text-white mt-1 block truncate">
                    {latestReading.value}
                    <span className="text-[10px] font-medium text-text-secondary ml-1">{selectedTabObj.unit}</span>
                  </span>
                </div>

                {/* 7-day average */}
                <div className="bg-white/[0.02] border border-white/10 p-3 rounded-2xl">
                  <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider">7d Average</span>
                  <span className="text-lg font-black text-white mt-1 block truncate">
                    {averageDisplay}
                    {averageDisplay !== 'None' && selectedTabObj.unit && (
                      <span className="text-[10px] font-medium text-text-secondary ml-1">{selectedTabObj.unit}</span>
                    )}
                  </span>
                </div>

                {/* Trend */}
                <div className="bg-white/[0.02] border border-white/10 p-3 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider">Trend</span>
                  <span className="mt-1 block">
                    {trend === 'up' ? (
                      <span className="text-red-400 font-extrabold text-sm flex items-center gap-1">
                        <ArrowUpRight size={16} /> Upward
                      </span>
                    ) : trend === 'down' ? (
                      <span className="text-emerald-400 font-extrabold text-sm flex items-center gap-1">
                        <ArrowDownRight size={16} /> Downward
                      </span>
                    ) : (
                      <span className="text-cyan-400 font-extrabold text-sm flex items-center gap-1">
                        <MoveRight size={16} /> Stable
                      </span>
                    )}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center border border-white/5 rounded-2xl bg-white/[0.01]">
                <p className="text-xs text-text-secondary">No readings logged for this metric.</p>
              </div>
            )}

            {/* Recent History Checklist */}
            {typeMetrics.length > 0 && (
              <div>
                <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider mb-2">
                  Logs History ({selectedTabObj.label})
                </span>
                <div className="space-y-2 max-h-[100px] overflow-y-auto pr-1 custom-scrollbar">
                  {typeMetrics.slice(0, 5).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-white/10 bg-white/[0.01]"
                    >
                      <div className="truncate max-w-[65%]">
                        <span className="text-xs font-black text-text-primary">
                          {m.value} {selectedTabObj.unit}
                        </span>
                        <div className="flex items-center gap-1.5 text-[9px] text-text-secondary mt-0.5 font-bold">
                          <span>{format(parseISO(m.date), 'MMM d')}</span>
                          <span>•</span>
                          <span>{m.time}</span>
                          {m.notes && (
                            <>
                              <span>•</span>
                              <span className="truncate italic">"{m.notes}"</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleEdit(m)}
                          className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all"
                          title="Edit"
                        >
                          <Edit2 size={10} />
                        </button>
                        <button
                          onClick={() => deleteMetric(m.id)}
                          className="p-1 rounded bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all"
                          title="Delete"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI health tip companion */}
        {!loadingTip && tip && (
          <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl relative overflow-hidden flex gap-2.5 items-start mt-2">
            <div className="absolute right-0 bottom-0 translate-x-1 translate-y-1 text-emerald-500/10 shrink-0">
              <Sparkles size={48} />
            </div>
            <div className="mt-0.5 p-1 rounded bg-emerald-500/10 text-emerald-400 shrink-0">
              <Lightbulb size={14} className="animate-pulse" />
            </div>
            <div className="space-y-0.5 z-10">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                AI Health Companion Suggestion
              </span>
              <p className="text-xs font-bold text-text-primary leading-relaxed">
                {tip}
              </p>
            </div>
          </div>
        )}
      </div>

      <HealthMetricModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        metric={editingMetric}
      />
    </GlassCard>
  )
}
