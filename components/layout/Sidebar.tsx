'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/dashboard',    label: 'Dashboard',  icon: '⌘' },
  { href: '/projects',     label: 'Projects',   icon: '◎' },
  { href: '/notes',        label: 'Notes',      icon: '✦' },
  { href: '/ai-assistant', label: 'AI Chat',    icon: '◈' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <motion.aside
      className="glass fixed left-0 top-0 h-screen w-[220px] flex flex-col py-8 px-4 z-50"
      style={{ borderRight: '1px solid var(--glass-border)' }}
      initial={{ x: -220, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {/* Logo */}
      <div className="mb-10 px-2">
        <p
          className="text-xl font-bold tracking-wider text-accent glow"
        >
          OzaaSpace
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
          Command Center
        </p>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm cursor-pointer transition-colors"
                style={{
                  background: active ? 'rgba(255,255,255,0.07)' : 'transparent',
                  border: active ? '1px solid var(--glass-border)' : '1px solid transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-tertiary)',
                }}
                whileHover={{ x: 4 }}
                transition={{ duration: 0.15 }}
              >
                <span style={{ color: active ? 'var(--accent)' : 'inherit' }}>
                  {item.icon}
                </span>
                {item.label}
                {active && (
                  <motion.div
                    className="ml-auto w-1 h-4 rounded-full"
                    style={{
                      background: 'var(--accent)',
                      boxShadow: '0 0 8px var(--accent)',
                    }}
                    layoutId="sidebar-indicator"
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <p className="px-2 text-xs" style={{ color: 'var(--text-tertiary)' }}>
        Jakarta, ID
      </p>
    </motion.aside>
  )
}
