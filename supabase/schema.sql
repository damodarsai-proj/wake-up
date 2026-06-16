-- Run this in your Supabase SQL Editor

-- Enable RLS
-- Each table uses Row Level Security so users only see their own data.

create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  type text not null,
  duration_mins integer not null,
  intensity text not null,
  score numeric not null,
  created_at timestamptz default now()
);

create table if not exists food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  meal_type text not null,
  food_key text not null,
  score numeric not null,
  created_at timestamptz default now()
);

create table if not exists sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null unique,
  hours numeric not null,
  score numeric not null,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  glasses integer not null,
  score numeric not null,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists daily_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  total_score numeric not null,
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- Row Level Security policies
alter table exercises enable row level security;
alter table food_logs enable row level security;
alter table sleep_logs enable row level security;
alter table water_logs enable row level security;
alter table daily_scores enable row level security;

create policy "Users manage own exercises" on exercises for all using (auth.uid() = user_id);
create policy "Users manage own food_logs" on food_logs for all using (auth.uid() = user_id);
create policy "Users manage own sleep_logs" on sleep_logs for all using (auth.uid() = user_id);
create policy "Users manage own water_logs" on water_logs for all using (auth.uid() = user_id);
create policy "Users manage own daily_scores" on daily_scores for all using (auth.uid() = user_id);
