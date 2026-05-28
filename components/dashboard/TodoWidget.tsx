'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '@/components/ui/GlassCard'
import { useTodos } from '@/lib/hooks/useTodos'

export default function TodoWidget() {
  const { todos, isLoading, addTodo, toggleTodo, deleteTodo } = useTodos()
  const [input, setInput] = useState('')
  const [adding, setAdding] = useState(false)

  const top3 = todos.slice(0, 3)

  async function handleAdd() {
    if (!input.trim()) return
    try {
      await addTodo(input.trim())
      setInput('')
      setAdding(false)
    } catch (e) {
      console.error('Failed to add todo:', e)
    }
  }

  if (isLoading) {
    return (
      <GlassCard delay={0.15}>
        <div
          className="animate-pulse rounded-xl h-32"
          style={{ background: 'var(--glass-bg)' }}
        />
      </GlassCard>
    )
  }

  return (
    <GlassCard delay={0.15}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Top Tasks
        </h3>
        <button
          onClick={() => setAdding(!adding)}
          className="text-xs px-2 py-1 rounded-lg transition-colors"
          style={{
            color: 'var(--accent)',
            border: '1px solid rgba(var(--accent-rgb), 0.3)',
          }}
        >
          {adding ? '✕' : '+ Add'}
        </button>
      </div>

      {/* Add input */}
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-3 flex gap-2 overflow-hidden"
          >
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Task baru..."
            />
            <button
              onClick={handleAdd}
              className="flex-shrink-0 px-3 rounded-lg text-sm font-bold"
              style={{ background: 'var(--accent)', color: '#0F172A' }}
            >
              ✓
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Todo list */}
      <div className="flex flex-col gap-2">
        <AnimatePresence>
          {top3.map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10, height: 0 }}
              className="flex items-center gap-3 group"
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTodo(todo.id, todo.completed)}
                className="w-4 h-4 rounded-full border flex-shrink-0 transition-all"
                style={{
                  borderColor: todo.completed ? 'var(--accent)' : 'var(--text-tertiary)',
                  background: todo.completed ? 'var(--accent)' : 'transparent',
                  boxShadow: todo.completed ? '0 0 8px var(--accent)' : 'none',
                }}
              />

              {/* Text */}
              <span
                className="text-sm flex-1 leading-tight"
                style={{
                  color: todo.completed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.text}
              </span>

              {/* Delete */}
              <button
                onClick={() => deleteTodo(todo.id)}
                className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--text-tertiary)' }}
              >
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {top3.length === 0 && (
          <p className="text-sm text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
            No tasks yet ✦
          </p>
        )}
      </div>

      {todos.length > 3 && (
        <p className="text-xs mt-3" style={{ color: 'var(--text-tertiary)' }}>
          +{todos.length - 3} more tasks
        </p>
      )}
    </GlassCard>
  )
}
