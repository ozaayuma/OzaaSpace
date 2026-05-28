'use client'
import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { useCursorGravity } from '@/lib/hooks/useCursorGravity'

interface FloatingGridProps {
  children: ReactNode
}

export default function FloatingGrid({ children }: FloatingGridProps) {
  const gravity = useCursorGravity(0.012)

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-6"
      animate={{ x: gravity.x, y: gravity.y }}
      transition={{ type: 'spring', stiffness: 80, damping: 25 }}
    >
      {children}
    </motion.div>
  )
}
