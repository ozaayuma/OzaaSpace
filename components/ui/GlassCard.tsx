'use client'
import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  delay?: number
  floatAmplitude?: number
}

export default function GlassCard({
  children,
  className = '',
  delay = 0,
  floatAmplitude = 7,
}: GlassCardProps) {
  return (
    <motion.div
      className={`glass rounded-2xl p-5 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: [0, -floatAmplitude, 0],
      }}
      transition={{
        opacity: { duration: 0.5, delay },
        y: {
          duration: 4 + delay * 0.5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay,
          repeatType: 'loop',
        },
      }}
      whileHover={{
        scale: 1.015,
        transition: { duration: 0.2 },
      }}
    >
      {children}
    </motion.div>
  )
}
