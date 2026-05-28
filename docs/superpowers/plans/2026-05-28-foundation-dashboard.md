# OzaaSpace Foundation + Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold OzaaSpace — Next.js 14 app dengan Antigravity visual system, Supabase backend, dan /dashboard page berisi weather widget, todo, dan countdown.

**Architecture:** Next.js 14 App Router di-deploy ke Vercel, tanpa auth (personal use). Supabase PostgreSQL untuk todos dan countdowns. OpenWeatherMap API untuk cuaca Jakarta yang mengubah CSS accent color secara dinamis. Visual system berbasis Framer Motion + CSS custom properties untuk efek floating organik dan cursor gravity.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Supabase JS v2, OpenWeatherMap API

---

## File Structure

```
ozaaspace/
├── app/
│   ├── layout.tsx                  # Root layout: font, CSS vars, nav
│   ├── page.tsx                    # Redirect → /dashboard
│   ├── globals.css                 # CSS variables + base styles
│   ├── dashboard/
│   │   └── page.tsx                # Dashboard page
│   ├── projects/
│   │   └── page.tsx                # Placeholder
│   ├── notes/
│   │   └── page.tsx                # Placeholder
│   └── ai-assistant/
│       └── page.tsx                # Placeholder
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx             # Desktop sidebar nav
│   │   └── BottomNav.tsx           # Mobile bottom nav
│   ├── ui/
│   │   └── GlassCard.tsx           # Reusable glassmorphism card
│   └── dashboard/
│       ├── WeatherWidget.tsx       # Cuaca + dynamic accent
│       ├── TodoWidget.tsx          # Top 3 todos dari Supabase
│       ├── CountdownWidget.tsx     # Countdown slider
│       └── FloatingGrid.tsx        # Cursor gravity grid wrapper
├── lib/
│   ├── supabase.ts                 # Supabase client singleton
│   ├── weather.ts                  # OpenWeatherMap fetch + color mapper
│   └── hooks/
│       ├── useWeather.ts           # SWR hook untuk weather data
│       ├── useTodos.ts             # CRUD todos dari Supabase
│       ├── useCountdowns.ts        # CRUD countdowns dari Supabase
│       └── useCursorGravity.ts     # Cursor → gravity offset
├── types/
│   └── index.ts                    # Shared TypeScript types
├── .env.local                      # API keys (tidak di-commit)
└── public/
    └── manifest.json               # PWA manifest dasar
```

---

## Task 1: Project Setup

**Files:**
- Create: `package.json` dependencies (via CLI)
- Create: `tailwind.config.ts`
- Create: `tsconfig.json`
- Create: `.env.local`

- [ ] **Step 1: Scaffold Next.js project**

```bash
npx create-next-app@latest ozaaspace \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --no-import-alias
cd ozaaspace
```

- [ ] **Step 2: Install dependencies**

```bash
npm install framer-motion @supabase/supabase-js swr
npm install -D @types/node
```

- [ ] **Step 3: Buat .env.local**

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_OPENWEATHER_KEY=your_openweathermap_api_key
```

- [ ] **Step 4: Update tailwind.config.ts**

```ts
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0F172A',
        accent: 'var(--accent)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
}
export default config
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: initial Next.js + Tailwind + Framer Motion setup"
```

---

## Task 2: Supabase Schema

**Files:**
- Run SQL di Supabase dashboard

- [ ] **Step 1: Buka Supabase dashboard → SQL Editor, jalankan:**

```sql
-- Todos
create table todos (
  id uuid default gen_random_uuid() primary key,
  text text not null,
  completed boolean default false,
  priority int default 0,
  created_at timestamptz default now()
);

-- Countdowns
create table countdowns (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  target_date timestamptz not null,
  created_at timestamptz default now()
);

-- Seed: 3 sample todos
insert into todos (text, priority) values
  ('Selesaikan BAB 4 skripsi', 1),
  ('Review proposal OzaaStore', 2),
  ('Push OzaaSpace ke Vercel', 3);

-- Seed: 1 sample countdown
insert into countdowns (title, target_date) values
  ('Sidang Skripsi', '2025-12-01T09:00:00+07:00');
```

- [ ] **Step 2: Di Supabase → Table Editor, verifikasi tabel todos dan countdowns muncul dengan data seed.**

- [ ] **Step 3: Di Supabase → Settings → API, copy Project URL dan anon key ke `.env.local`**

---

## Task 3: TypeScript Types

**Files:**
- Create: `types/index.ts`

- [ ] **Step 1: Buat file types**

```ts
// types/index.ts
export interface Todo {
  id: string
  text: string
  completed: boolean
  priority: number
  created_at: string
}

export interface Countdown {
  id: string
  title: string
  target_date: string
  created_at: string
}

export interface WeatherData {
  temp: number
  condition: string       // 'Clear' | 'Clouds' | 'Rain' | 'Thunderstorm' | 'Drizzle' | 'Snow'
  description: string
  humidity: number
  windSpeed: number
  icon: string
  accent: string          // hex color berdasarkan kondisi cuaca
  accentRgb: string       // "r, g, b" format untuk CSS rgba()
}
```

- [ ] **Step 2: Commit**

```bash
git add types/index.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 4: CSS Visual System

**Files:**
- Modify: `app/globals.css`
- Create: `app/layout.tsx`

- [ ] **Step 1: Tulis globals.css**

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #0F172A;
  --accent: #0DF5E3;
  --accent-rgb: 13, 245, 227;
  --glass-bg: rgba(255, 255, 255, 0.04);
  --glass-border: rgba(255, 255, 255, 0.08);
  --glass-hover: rgba(255, 255, 255, 0.07);
  --text-primary: rgba(255, 255, 255, 0.92);
  --text-secondary: rgba(255, 255, 255, 0.55);
  --text-tertiary: rgba(255, 255, 255, 0.3);
  --sidebar-width: 220px;
  --nav-height: 64px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  background: var(--bg);
  color: var(--text-primary);
  font-family: var(--font-inter), system-ui, sans-serif;
  min-height: 100vh;
  overflow-x: hidden;
}

/* Background nebula effect */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  background:
    radial-gradient(ellipse 80% 60% at 20% 10%, rgba(var(--accent-rgb), 0.04) 0%, transparent 60%),
    radial-gradient(ellipse 60% 40% at 80% 80%, rgba(139, 92, 246, 0.05) 0%, transparent 60%);
  pointer-events: none;
  z-index: 0;
}

/* Glass card utility */
.glass {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.glass:hover {
  background: var(--glass-hover);
  border-color: rgba(var(--accent-rgb), 0.2);
}

/* Accent glow text */
.text-accent {
  color: var(--accent);
}

.glow {
  text-shadow: 0 0 20px rgba(var(--accent-rgb), 0.6);
}

/* Scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--glass-border); border-radius: 2px; }
```

- [ ] **Step 2: Buat app/layout.tsx**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '@/components/layout/Sidebar'
import BottomNav from '@/components/layout/BottomNav'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'OzaaSpace',
  description: 'Personal Command Center',
  manifest: '/manifest.json',
  themeColor: '#0F172A',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {/* Desktop sidebar */}
        <div className="hidden md:flex">
          <Sidebar />
        </div>

        {/* Main content */}
        <main
          className="relative z-10 min-h-screen md:ml-[220px] pb-20 md:pb-0"
        >
          {children}
        </main>

        {/* Mobile bottom nav */}
        <div className="md:hidden">
          <BottomNav />
        </div>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add app/globals.css app/layout.tsx
git commit -m "feat: CSS visual system + root layout"
```

---

## Task 5: Supabase Client

**Files:**
- Create: `lib/supabase.ts`

- [ ] **Step 1: Buat Supabase singleton client**

```ts
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

- [ ] **Step 2: Commit**

```bash
git add lib/supabase.ts
git commit -m "feat: Supabase client"
```

---

## Task 6: Weather Service

**Files:**
- Create: `lib/weather.ts`
- Create: `lib/hooks/useWeather.ts`

- [ ] **Step 1: Buat weather fetcher + color mapper**

```ts
// lib/weather.ts
import { WeatherData } from '@/types'

const JAKARTA_LAT = -6.2088
const JAKARTA_LON = 106.8456

const conditionAccentMap: Record<string, { accent: string; accentRgb: string }> = {
  Clear:        { accent: '#ADFF2F', accentRgb: '173, 255, 47' },   // Cyber Lime
  Clouds:       { accent: '#0DF5E3', accentRgb: '13, 245, 227' },   // Neon Teal
  Rain:         { accent: '#60A5FA', accentRgb: '96, 165, 250' },   // Blue
  Drizzle:      { accent: '#93C5FD', accentRgb: '147, 197, 253' },  // Light Blue
  Thunderstorm: { accent: '#A78BFA', accentRgb: '167, 139, 250' },  // Purple
  Snow:         { accent: '#E0F2FE', accentRgb: '224, 242, 254' },  // Ice White
  Mist:         { accent: '#94A3B8', accentRgb: '148, 163, 184' },  // Gray
  Haze:         { accent: '#94A3B8', accentRgb: '148, 163, 184' },
  Smoke:        { accent: '#94A3B8', accentRgb: '148, 163, 184' },
  Fog:          { accent: '#94A3B8', accentRgb: '148, 163, 184' },
}

const DEFAULT_ACCENT = { accent: '#0DF5E3', accentRgb: '13, 245, 227' }

export async function fetchWeather(): Promise<WeatherData> {
  const key = process.env.NEXT_PUBLIC_OPENWEATHER_KEY
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${JAKARTA_LAT}&lon=${JAKARTA_LON}&appid=${key}&units=metric`

  const res = await fetch(url, { next: { revalidate: 1800 } }) // cache 30 menit
  if (!res.ok) throw new Error(`Weather fetch failed: ${res.status}`)

  const data = await res.json()
  const condition: string = data.weather[0].main
  const colors = conditionAccentMap[condition] ?? DEFAULT_ACCENT

  return {
    temp: Math.round(data.main.temp),
    condition,
    description: data.weather[0].description,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // m/s → km/h
    icon: data.weather[0].icon,
    accent: colors.accent,
    accentRgb: colors.accentRgb,
  }
}
```

- [ ] **Step 2: Buat useWeather hook**

```ts
// lib/hooks/useWeather.ts
import useSWR from 'swr'
import { fetchWeather } from '@/lib/weather'
import { WeatherData } from '@/types'
import { useEffect } from 'react'

export function useWeather() {
  const { data, error, isLoading } = useSWR<WeatherData>('weather-jakarta', fetchWeather, {
    refreshInterval: 1800000, // refresh setiap 30 menit
    revalidateOnFocus: false,
  })

  // Update CSS variables ketika accent berubah
  useEffect(() => {
    if (data) {
      document.documentElement.style.setProperty('--accent', data.accent)
      document.documentElement.style.setProperty('--accent-rgb', data.accentRgb)
    }
  }, [data?.accent])

  return { weather: data, error, isLoading }
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/weather.ts lib/hooks/useWeather.ts
git commit -m "feat: weather service + dynamic accent color hook"
```

---

## Task 7: Supabase Hooks

**Files:**
- Create: `lib/hooks/useTodos.ts`
- Create: `lib/hooks/useCountdowns.ts`

- [ ] **Step 1: Buat useTodos hook**

```ts
// lib/hooks/useTodos.ts
import useSWR from 'swr'
import { supabase } from '@/lib/supabase'
import { Todo } from '@/types'

async function fetchTodos(): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('priority', { ascending: true })
    .limit(10)

  if (error) throw error
  return data as Todo[]
}

export function useTodos() {
  const { data, error, isLoading, mutate } = useSWR<Todo[]>('todos', fetchTodos)

  async function addTodo(text: string) {
    const maxPriority = data ? Math.max(...data.map(t => t.priority), 0) : 0
    const { data: inserted, error } = await supabase
      .from('todos')
      .insert({ text, priority: maxPriority + 1 })
      .select()
      .single()
    if (error) throw error
    mutate()
    return inserted
  }

  async function toggleTodo(id: string, completed: boolean) {
    const { error } = await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id)
    if (error) throw error
    mutate()
  }

  async function deleteTodo(id: string) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (error) throw error
    mutate()
  }

  return {
    todos: data ?? [],
    isLoading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
  }
}
```

- [ ] **Step 2: Buat useCountdowns hook**

```ts
// lib/hooks/useCountdowns.ts
import useSWR from 'swr'
import { supabase } from '@/lib/supabase'
import { Countdown } from '@/types'

async function fetchCountdowns(): Promise<Countdown[]> {
  const { data, error } = await supabase
    .from('countdowns')
    .select('*')
    .order('target_date', { ascending: true })

  if (error) throw error
  return data as Countdown[]
}

export function useCountdowns() {
  const { data, error, isLoading, mutate } = useSWR<Countdown[]>('countdowns', fetchCountdowns)

  async function addCountdown(title: string, targetDate: string) {
    const { error } = await supabase
      .from('countdowns')
      .insert({ title, target_date: targetDate })
    if (error) throw error
    mutate()
  }

  async function deleteCountdown(id: string) {
    const { error } = await supabase.from('countdowns').delete().eq('id', id)
    if (error) throw error
    mutate()
  }

  // Hitung hari tersisa untuk setiap countdown
  const countdownsWithDays = (data ?? []).map(cd => {
    const diff = new Date(cd.target_date).getTime() - Date.now()
    const days = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
    return { ...cd, daysLeft: days }
  })

  return {
    countdowns: countdownsWithDays,
    isLoading,
    error,
    addCountdown,
    deleteCountdown,
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/hooks/useTodos.ts lib/hooks/useCountdowns.ts
git commit -m "feat: Supabase todos + countdowns hooks"
```

---

## Task 8: Cursor Gravity Hook

**Files:**
- Create: `lib/hooks/useCursorGravity.ts`

- [ ] **Step 1: Buat cursor gravity hook**

```ts
// lib/hooks/useCursorGravity.ts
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
```

- [ ] **Step 2: Commit**

```bash
git add lib/hooks/useCursorGravity.ts
git commit -m "feat: cursor gravity hook"
```

---

## Task 9: GlassCard + FloatingGrid UI Components

**Files:**
- Create: `components/ui/GlassCard.tsx`
- Create: `components/dashboard/FloatingGrid.tsx`

- [ ] **Step 1: Buat GlassCard component**

```tsx
// components/ui/GlassCard.tsx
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
  floatAmplitude = 8,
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
          duration: 4 + delay,
          repeat: Infinity,
          ease: 'easeInOut',
          delay,
        },
      }}
      whileHover={{
        scale: 1.01,
        transition: { duration: 0.2 },
      }}
    >
      {children}
    </motion.div>
  )
}
```

- [ ] **Step 2: Buat FloatingGrid wrapper**

```tsx
// components/dashboard/FloatingGrid.tsx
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
      transition={{ type: 'spring', stiffness: 80, damping: 20 }}
    >
      {children}
    </motion.div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/ui/GlassCard.tsx components/dashboard/FloatingGrid.tsx
git commit -m "feat: GlassCard + FloatingGrid with cursor gravity"
```

---

## Task 10: Navigation Components

**Files:**
- Create: `components/layout/Sidebar.tsx`
- Create: `components/layout/BottomNav.tsx`

- [ ] **Step 1: Buat Sidebar**

```tsx
// components/layout/Sidebar.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/dashboard',     label: 'Dashboard',  icon: '⌘' },
  { href: '/projects',      label: 'Projects',   icon: '◎' },
  { href: '/notes',         label: 'Notes',      icon: '✦' },
  { href: '/ai-assistant',  label: 'AI Chat',    icon: '◈' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <motion.aside
      className="glass fixed left-0 top-0 h-screen w-[220px] flex flex-col py-8 px-4 z-50 border-r border-white/5"
      initial={{ x: -220, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {/* Logo */}
      <div className="mb-10 px-2">
        <span className="text-xl font-bold text-accent glow tracking-wider">OzaaSpace</span>
        <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>Command Center</p>
      </div>

      {/* Nav links */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-colors cursor-pointer
                  ${active
                    ? 'bg-white/8 text-white border border-white/10'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/4'
                  }`}
                whileHover={{ x: 4 }}
                transition={{ duration: 0.15 }}
              >
                <span className="text-base" style={active ? { color: 'var(--accent)' } : {}}>
                  {item.icon}
                </span>
                {item.label}
                {active && (
                  <motion.div
                    className="ml-auto w-1 h-4 rounded-full"
                    style={{ background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)' }}
                    layoutId="sidebar-indicator"
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* Bottom info */}
      <div className="px-2 text-xs" style={{ color: 'var(--text-tertiary)' }}>
        Jakarta, Indonesia
      </div>
    </motion.aside>
  )
}
```

- [ ] **Step 2: Buat BottomNav**

```tsx
// components/layout/BottomNav.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/dashboard',     label: 'Home',    icon: '⌘' },
  { href: '/projects',      label: 'Projects',icon: '◎' },
  { href: '/notes',         label: 'Notes',   icon: '✦' },
  { href: '/ai-assistant',  label: 'AI',      icon: '◈' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <motion.nav
      className="glass fixed bottom-4 left-4 right-4 flex justify-around items-center py-3 px-2 rounded-2xl z-50 border border-white/8"
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      style={{ backdropFilter: 'blur(20px)' }}
    >
      {navItems.map((item) => {
        const active = pathname.startsWith(item.href)
        return (
          <Link key={item.href} href={item.href} className="flex-1">
            <motion.div
              className="flex flex-col items-center gap-1 py-1"
              whileTap={{ scale: 0.9 }}
            >
              <span
                className="text-lg"
                style={{ color: active ? 'var(--accent)' : 'var(--text-tertiary)' }}
              >
                {item.icon}
              </span>
              <span
                className="text-[10px]"
                style={{ color: active ? 'var(--text-primary)' : 'var(--text-tertiary)' }}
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
```

- [ ] **Step 3: Commit**

```bash
git add components/layout/Sidebar.tsx components/layout/BottomNav.tsx
git commit -m "feat: Sidebar + BottomNav with active state + Framer Motion"
```

---

## Task 11: Dashboard Widgets

**Files:**
- Create: `components/dashboard/WeatherWidget.tsx`
- Create: `components/dashboard/TodoWidget.tsx`
- Create: `components/dashboard/CountdownWidget.tsx`

- [ ] **Step 1: Buat WeatherWidget**

```tsx
// components/dashboard/WeatherWidget.tsx
'use client'
import GlassCard from '@/components/ui/GlassCard'
import { useWeather } from '@/lib/hooks/useWeather'

export default function WeatherWidget() {
  const { weather, isLoading } = useWeather()

  if (isLoading) return (
    <GlassCard delay={0} className="col-span-1 md:col-span-2 xl:col-span-1">
      <div className="animate-pulse h-24 rounded-xl" style={{ background: 'var(--glass-bg)' }} />
    </GlassCard>
  )

  if (!weather) return null

  return (
    <GlassCard delay={0} className="col-span-1 md:col-span-2 xl:col-span-1">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>Jakarta</p>
          <p className="text-5xl font-light text-accent glow">{weather.temp}°</p>
          <p className="text-sm mt-1 capitalize" style={{ color: 'var(--text-secondary)' }}>
            {weather.description}
          </p>
        </div>
        <img
          src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
          alt={weather.condition}
          className="w-16 h-16 opacity-80"
        />
      </div>
      <div className="flex gap-4 mt-4 text-xs" style={{ color: 'var(--text-tertiary)' }}>
        <span>💧 {weather.humidity}%</span>
        <span>💨 {weather.windSpeed} km/h</span>
        <span className="ml-auto" style={{ color: 'var(--accent)' }}>{weather.condition}</span>
      </div>
    </GlassCard>
  )
}
```

- [ ] **Step 2: Buat TodoWidget**

```tsx
// components/dashboard/TodoWidget.tsx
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
    await addTodo(input.trim())
    setInput('')
    setAdding(false)
  }

  if (isLoading) return (
    <GlassCard delay={0.1}>
      <div className="animate-pulse h-32 rounded-xl" style={{ background: 'var(--glass-bg)' }} />
    </GlassCard>
  )

  return (
    <GlassCard delay={0.1}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Top Tasks</h3>
        <button
          onClick={() => setAdding(!adding)}
          className="text-xs px-2 py-1 rounded-lg transition-colors"
          style={{ color: 'var(--accent)', border: '1px solid rgba(var(--accent-rgb), 0.3)' }}
        >
          + Add
        </button>
      </div>

      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-3 flex gap-2"
          >
            <input
              autoFocus
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              placeholder="New task..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-accent"
              style={{ '--focus-accent': 'var(--accent)' } as React.CSSProperties}
            />
            <button
              onClick={handleAdd}
              className="px-3 py-2 rounded-lg text-sm font-medium"
              style={{ background: 'var(--accent)', color: '#0F172A' }}
            >
              ✓
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-2">
        <AnimatePresence>
          {top3.map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-3 group"
            >
              <button
                onClick={() => toggleTodo(todo.id, todo.completed)}
                className="w-4 h-4 rounded-full border flex-shrink-0 transition-all"
                style={{
                  borderColor: todo.completed ? 'var(--accent)' : 'var(--text-tertiary)',
                  background: todo.completed ? 'var(--accent)' : 'transparent',
                  boxShadow: todo.completed ? '0 0 8px var(--accent)' : 'none',
                }}
              />
              <span
                className="text-sm flex-1 transition-colors"
                style={{
                  color: todo.completed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 text-xs transition-opacity"
                style={{ color: 'var(--text-tertiary)' }}
              >
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {top3.length === 0 && (
          <p className="text-sm text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
            No tasks yet
          </p>
        )}
      </div>
    </GlassCard>
  )
}
```

- [ ] **Step 3: Buat CountdownWidget**

```tsx
// components/dashboard/CountdownWidget.tsx
'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '@/components/ui/GlassCard'
import { useCountdowns } from '@/lib/hooks/useCountdowns'

export default function CountdownWidget() {
  const { countdowns, isLoading, addCountdown } = useCountdowns()
  const [index, setIndex] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')

  const current = countdowns[index]

  async function handleAdd() {
    if (!title.trim() || !date) return
    await addCountdown(title.trim(), new Date(date).toISOString())
    setTitle('')
    setDate('')
    setShowForm(false)
  }

  if (isLoading) return (
    <GlassCard delay={0.2}>
      <div className="animate-pulse h-28 rounded-xl" style={{ background: 'var(--glass-bg)' }} />
    </GlassCard>
  )

  return (
    <GlassCard delay={0.2}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Countdowns</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs px-2 py-1 rounded-lg"
          style={{ color: 'var(--accent)', border: '1px solid rgba(var(--accent-rgb), 0.3)' }}
        >
          + Add
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-3 flex flex-col gap-2"
          >
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Event name..."
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none"
            />
            <input
              type="datetime-local"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none"
            />
            <button
              onClick={handleAdd}
              className="py-2 rounded-lg text-sm font-medium"
              style={{ background: 'var(--accent)', color: '#0F172A' }}
            >
              Add Countdown
            </button>
          </motion.div>
        )}
      </AnimatePresence>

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
              <p
                className="text-6xl font-bold glow"
                style={{ color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}
              >
                {current.daysLeft}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>days left</p>
              <p className="text-sm mt-2 font-medium">{current.title}</p>
            </motion.div>
          </AnimatePresence>

          {countdowns.length > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              {countdowns.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className="w-1.5 h-1.5 rounded-full transition-all"
                  style={{
                    background: i === index ? 'var(--accent)' : 'var(--text-tertiary)',
                    boxShadow: i === index ? '0 0 6px var(--accent)' : 'none',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
          No countdowns yet
        </p>
      )}
    </GlassCard>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/dashboard/
git commit -m "feat: WeatherWidget + TodoWidget + CountdownWidget"
```

---

## Task 12: Dashboard Page + Placeholders

**Files:**
- Create: `app/dashboard/page.tsx`
- Create: `app/page.tsx`
- Create: `app/projects/page.tsx`
- Create: `app/notes/page.tsx`
- Create: `app/ai-assistant/page.tsx`

- [ ] **Step 1: Buat dashboard page**

```tsx
// app/dashboard/page.tsx
import FloatingGrid from '@/components/dashboard/FloatingGrid'
import WeatherWidget from '@/components/dashboard/WeatherWidget'
import TodoWidget from '@/components/dashboard/TodoWidget'
import CountdownWidget from '@/components/dashboard/CountdownWidget'

export default function DashboardPage() {
  return (
    <div className="min-h-screen pt-6">
      <div className="px-6 mb-2">
        <h1 className="text-2xl font-semibold">Command Center</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <FloatingGrid>
        <WeatherWidget />
        <TodoWidget />
        <CountdownWidget />
      </FloatingGrid>
    </div>
  )
}
```

- [ ] **Step 2: Buat root redirect**

```tsx
// app/page.tsx
import { redirect } from 'next/navigation'
export default function Home() {
  redirect('/dashboard')
}
```

- [ ] **Step 3: Buat placeholder pages**

```tsx
// app/projects/page.tsx
export default function ProjectsPage() {
  return (
    <div className="p-6 flex items-center justify-center min-h-screen">
      <p style={{ color: 'var(--text-tertiary)' }}>Projects — coming in sub-project 2a</p>
    </div>
  )
}
```

```tsx
// app/notes/page.tsx
export default function NotesPage() {
  return (
    <div className="p-6 flex items-center justify-center min-h-screen">
      <p style={{ color: 'var(--text-tertiary)' }}>Notes — coming in sub-project 2b</p>
    </div>
  )
}
```

```tsx
// app/ai-assistant/page.tsx
export default function AIAssistantPage() {
  return (
    <div className="p-6 flex items-center justify-center min-h-screen">
      <p style={{ color: 'var(--text-tertiary)' }}>AI Assistant — coming in sub-project 3</p>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add app/
git commit -m "feat: dashboard page + placeholder routes"
```

---

## Task 13: PWA Manifest

**Files:**
- Create: `public/manifest.json`
- Modify: `app/layout.tsx` (metadata sudah include manifest)

- [ ] **Step 1: Buat manifest.json**

```json
{
  "name": "OzaaSpace",
  "short_name": "OzaaSpace",
  "description": "Personal Command Center",
  "start_url": "/dashboard",
  "display": "standalone",
  "background_color": "#0F172A",
  "theme_color": "#0F172A",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

- [ ] **Step 2: Commit**

```bash
git add public/manifest.json
git commit -m "feat: PWA manifest"
```

---

## Task 14: Deploy ke Vercel

- [ ] **Step 1: Push ke GitHub**

```bash
git remote add origin https://github.com/username/ozaaspace.git
git push -u origin main
```

- [ ] **Step 2: Import project di Vercel**

Buka vercel.com → New Project → Import Git Repository → pilih `ozaaspace`

- [ ] **Step 3: Tambah environment variables di Vercel dashboard:**

```
NEXT_PUBLIC_SUPABASE_URL        = your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY   = your_supabase_anon_key
NEXT_PUBLIC_OPENWEATHER_KEY     = your_openweathermap_api_key
```

- [ ] **Step 4: Deploy dan verifikasi**

Setelah deploy selesai, buka URL Vercel dan cek:
- `/dashboard` muncul dengan widgets
- Cuaca Jakarta tampil
- Todo bisa di-add dan di-toggle
- Countdown menghitung mundur
- Sidebar muncul di desktop, BottomNav di mobile
- Accent color berubah sesuai kondisi cuaca

---

## Self-Review Checklist

- [x] Spec coverage: Foundation ✓, Dashboard widgets ✓, Navigation ✓, Visual system ✓, PWA manifest ✓, Deploy ✓
- [x] No placeholders — semua task punya kode lengkap
- [x] Type consistency — `WeatherData`, `Todo`, `Countdown` konsisten di semua file
- [x] Hooks consistent — `useTodos`, `useCountdowns`, `useWeather` semua return pattern yang sama
