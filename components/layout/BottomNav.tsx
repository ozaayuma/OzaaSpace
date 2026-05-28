'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/dashboard',    label: 'Home',    icon: '⌘' },
  { href: '/projects',     label: 'Projects',icon: '◎' },
  { href: '/notes',        label: 'Notes',   icon: '✦' },
  { href: '/ai-assistant', label: 'AI',      icon: '◈' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <motion.nav
      className="glass fixed bottom-4 left-4 right-4 flex justify-around items-center py-3 px-2 rounded-2xl z-50"
      style={{
        border: '1px solid var(--glass-border)',
        backdropFilter: 'blur(20px)',
      }}
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      {navItems.map((item) => {
        const active = pathname.startsWith(item.href)
        return (
          <Link key={item.href} href={item.href} className="flex-1">
            <motion.div
              className="flex flex-col items-center gap-1 py-1"
              whileTap={{ scale: 0.88 }}
            >
              <span
                className="text-lg"
                style={{ color: active ? 'var(--accent)' : 'var(--text-tertiary)' }}
              >
                {item.icon}
              </span>
              <span
                className="text-[10px]"
                style={{
                  color: active ? 'var(--text-primary)' : 'var(--text-tertiary)',
                }}
              >
                {item.label}
              </span>
              {active && (
                <motion.div
                  className="w-1 h-1 rounded-full"
                  style={{ background: 'var(--accent)' }}
                  layoutId="bottom-indicator"
                />
              )}
            </motion.div>
          </Link>
        )
      })}
    </motion.nav>
  )
}
