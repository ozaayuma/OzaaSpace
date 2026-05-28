'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '@/components/ui/GlassCard'
import { useCountdowns } from '@/lib/hooks/useCountdowns'

export default function CountdownWidget() {
  const { countdowns, isLoading, addCountdown, deleteCountdown } = useCountdowns()
  const [index, setIndex] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')

  const current = countdowns[Math.min(index, countdowns.length - 1)]

  async function handleAdd() {
    if (!title.trim() || !date) return
    try {
      await addCountdown(title.trim(), new Date(date).toISOString())
      setTitle('')
      setDate('')
      setShowForm(false)
      setIndex(countdowns.length) // jump to new item
    } catch (e) {
      console.error('Failed to add countdown:', e)
    }
  }

  if (isLoading) {
    return (
      <GlassCard delay={0.3}>
        <div
          className="animate-pulse rounded-xl h-28"
          style={{ background: 'var(--glass-bg)' }}
        />
      </GlassCard>
    )
  }

  return (
    <GlassCard delay={0.3}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Countdowns
        </h3>
        <div className="flex gap-2">
          {current && (
            <button
              onClick={() => deleteCountdown(current.id)}
              className="text-xs px-2 py-1 rounded-lg"
              style={{ color: 'var(--text-tertiary)', border: '1px solid var(--glass-border)' }}
            >
              ✕
            </button>
          )}
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-xs px-2 py-1 rounded-lg"
            style={{
              color: 'var(--accent)',
              border: '1px solid rgba(var(--accent-rgb), 0.3)',
            }}
          >
            {showForm ? 'Cancel' : '+ Add'}
          </button>
        </div>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 flex flex-col gap-2 overflow-hidden"
          >
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama event..."
            />
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <button
              onClick={handleAdd}
              className="py-2 rounded-xl text-sm font-bold"
              style={{ background: 'var(--accent)', color: '#0F172A' }}
            >
              Tambah
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Countdown display */}
      {current ? (
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center py-2"
            >
              <motion.p
                className="text-6xl font-bold glow text-accent"
                style={{ fontVariantNumeric: 'tabular-nums' }}
                key={current.daysLeft}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              >
                {current.daysLeft}
              </motion.p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                hari lagi
              </p>
              <p
                className="text-sm mt-2 font-medium truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {current.title}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                {new Date(current.target_date).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Slider dots */}
          {countdowns.length > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              {countdowns.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className="rounded-full transition-all"
                  style={{
                    width: i === index ? '16px' : '6px',
                    height: '6px',
                    background: i === index ? 'var(--accent)' : 'var(--text-tertiary)',
                    boxShadow: i === index ? '0 0 8px var(--accent)' : 'none',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-center py-6" style={{ color: 'var(--text-tertiary)' }}>
          No countdowns yet ◎
        </p>
      )}
    </GlassCard>
  )
}
