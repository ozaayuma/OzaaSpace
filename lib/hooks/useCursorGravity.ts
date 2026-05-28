'use client'
import { useState, useEffect } from 'react'

interface GravityOffset {
  x: number
  y: number
}

export function useCursorGravity(strength: number = 0.015): GravityOffset {
  const [offset, setOffset] = useState<GravityOffset>({ x: 0, y: 0 })

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const cx = window.innerWidth / 2
      const cy = window.innerHeight / 2
      setOffset({
        x: (e.clientX - cx) * strength,
        y: (e.clientY - cy) * strength,
      })
    }

    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [strength])

  return offset
}
