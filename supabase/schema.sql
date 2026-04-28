-- ============================================================
-- JARVIS — Complete Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null default 'Toby',
  calorie_goal integer not null default 2500,
  protein_goal integer not null default 180,
  carbs_goal integer not null default 300,
  fat_goal integer not null default 80,
  water_goal integer not null default 2500,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Toby'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- HEALTH LOGS
-- ============================================================
create table if not exists public.health_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  weight_kg numeric(5,2),
  water_ml integer not null default 0,
  sleep_bedtime time,
  sleep_waketime time,
  sleep_hours numeric(4,1),
  sleep_quality smallint check (sleep_quality between 1 and 10),
  whoop_recovery smallint check (whoop_recovery between 0 and 100),
  whoop_hrv numeric(6,1),
  whoop_rhr smallint,
  whoop_strain numeric(4,1),
  mood smallint check (mood between 1 and 10),
  energy smallint check (energy between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, date)
);

alter table public.health_logs enable row level security;

create policy "Users can manage own health logs"
  on public.health_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- WORKOUTS
-- ============================================================
create table if not exists public.workouts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  type text not null check (type in ('Push', 'Pull', 'Legs', 'Cardio', 'Other')),
  notes text,
  created_at timestamptz not null default now()
);

alter table public.workouts enable row level security;

create policy "Users can manage own workouts"
  on public.workouts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- EXERCISES
-- ============================================================
create table if not exists public.exercises (
  id uuid default uuid_generate_v4() primary key,
  workout_id uuid references public.workouts(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  sets jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table public.exercises enable row level security;

create policy "Users can manage own exercises"
  on public.exercises for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- NUTRITION LOGS
-- ============================================================
create table if not exists public.nutrition_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  meal_name text not null,
  calories integer not null default 0,
  protein_g numeric(6,1) not null default 0,
  carbs_g numeric(6,1) not null default 0,
  fat_g numeric(6,1) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.nutrition_logs enable row level security;

create policy "Users can manage own nutrition logs"
  on public.nutrition_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- JOURNAL ENTRIES
-- ============================================================
create table if not exists public.journal_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  grateful text,
  focus text,
  reflection text,
  free_write text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, date)
);

alter table public.journal_entries enable row level security;

create policy "Users can manage own journal entries"
  on public.journal_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- UPDATED_AT TRIGGER HELPER
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_health_logs_updated_at
  before update on public.health_logs
  for each row execute procedure public.set_updated_at();

create trigger set_journal_updated_at
  before update on public.journal_entries
  for each row execute procedure public.set_updated_at();

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();
