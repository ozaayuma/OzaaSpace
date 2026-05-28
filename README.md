# OzaaSpace 🚀

Personal Command Center — Antigravity aesthetic, real-time data, PWA-ready.

## Stack

- **Next.js 14** App Router + TypeScript
- **Tailwind CSS** + **Framer Motion** (Antigravity visual system)
- **Supabase** PostgreSQL (todos, countdowns)
- **OpenWeatherMap** API (cuaca Jakarta → dynamic accent color)
- **Vercel** deploy

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** → paste isi `supabase-setup.sql` → Run
3. Copy **Project URL** dan **anon key** dari Settings → API

### 3. Setup OpenWeatherMap

1. Daftar di [openweathermap.org](https://openweathermap.org/api)
2. Copy API key dari dashboard

### 4. Environment variables

```bash
cp .env.local.example .env.local
```

Isi `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_OPENWEATHER_KEY=abc123...
```

### 5. Run dev server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## Deploy ke Vercel

1. Push ke GitHub
2. Import project di [vercel.com](https://vercel.com)
3. Tambah environment variables di Vercel dashboard (sama seperti `.env.local`)
4. Deploy

---

## Fitur Sub-project 1 (Foundation + Dashboard)

- [x] Antigravity visual system (glassmorphism + floating animations)
- [x] Cursor gravity — widget cards merespons gerakan kursor
- [x] Dynamic accent color berubah sesuai kondisi cuaca Jakarta
- [x] Weather widget (OpenWeatherMap)
- [x] Todo widget dengan CRUD (Supabase)
- [x] Countdown widget dengan slider dots
- [x] Desktop sidebar + mobile bottom nav
- [x] PWA manifest (installable di HP)
- [x] Nebula background yang reaktif terhadap accent color

## Roadmap

- [ ] Sub-project 2a: `/projects` — Orbiting Milestones
- [ ] Sub-project 2b: `/notes` — Floating particles + Matter.js AI cleanup
- [ ] Sub-project 3: `/ai-assistant` — Chatbot + ngrok + dynamic API key swapper
- [ ] Sub-project 4: Push notifications + Gyroscope effects
