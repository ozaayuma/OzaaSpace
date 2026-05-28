-- ================================================
-- OzaaSpace — Supabase Schema Setup
-- Jalankan di: Supabase Dashboard → SQL Editor
-- ================================================

-- Todos
create table if not exists todos (
  id uuid default gen_random_uuid() primary key,
  text text not null,
  completed boolean default false,
  priority int default 0,
  created_at timestamptz default now()
);

-- Countdowns
create table if not exists countdowns (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  target_date timestamptz not null,
  created_at timestamptz default now()
);

-- Seed: sample todos
insert into todos (text, priority) values
  ('Selesaikan BAB 4 skripsi', 1),
  ('Review proposal OzaaStore', 2),
  ('Push OzaaSpace ke Vercel', 3);

-- Seed: sample countdown
insert into countdowns (title, target_date) values
  ('Sidang Skripsi', '2025-12-01T09:00:00+07:00');
