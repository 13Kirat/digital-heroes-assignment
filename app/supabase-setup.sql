-- Golf Charity Platform - Supabase Database Setup
-- Run this SQL in your Supabase SQL Editor

-- =====================================================
-- TABLES
-- =====================================================

-- Users table (extends Supabase auth.users)
create table if not exists users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  name text not null,
  role text default 'user' check (role in ('user', 'admin')),
  subscription_status text default 'inactive' check (subscription_status in ('active', 'inactive', 'cancelled', 'past_due')),
  subscription_plan text check (subscription_plan in ('monthly', 'yearly')),
  subscription_start_date timestamptz,
  subscription_end_date timestamptz,
  charity_id uuid,
  charity_contribution_percent integer default 10 check (charity_contribution_percent >= 10 and charity_contribution_percent <= 100),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Charities table
create table if not exists charities (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  logo_url text,
  website_url text,
  total_received decimal(10,2) default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'users_charity_id_fkey'
  ) then
    alter table users
      add constraint users_charity_id_fkey
      foreign key (charity_id)
      references charities(id);
  end if;
end $$;

-- Scores table
create table if not exists scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references users(id) on delete cascade not null,
  score integer not null check (score >= 1 and score <= 45),
  date date not null,
  created_at timestamptz default now()
);

-- Draws table
create table if not exists draws (
  id uuid default gen_random_uuid() primary key,
  draw_date date not null,
  numbers integer[] default array[]::integer[],
  draw_type text default 'random' check (draw_type in ('random', 'algorithmic')),
  status text default 'scheduled' check (status in ('scheduled', 'running', 'completed', 'published')),
  jackpot_rollover decimal(10,2) default 0,
  total_pool decimal(10,2) default 0,
  created_at timestamptz default now(),
  published_at timestamptz
);

-- Winners table
create table if not exists winners (
  id uuid default gen_random_uuid() primary key,
  draw_id uuid references draws(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  match_count integer not null check (match_count in (3, 4, 5)),
  prize_amount decimal(10,2) not null,
  status text default 'pending' check (status in ('pending', 'verified', 'rejected', 'paid')),
  proof_url text,
  verified_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz default now()
);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
alter table users enable row level security;
alter table scores enable row level security;
alter table charities enable row level security;
alter table draws enable row level security;
alter table winners enable row level security;

-- SECURITY DEFINER helper to avoid RLS recursion when checking admin role
create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Users table policies
create policy "Users can read own profile"
  on users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on users for update
  using (auth.uid() = id);

create policy "Admins can read all users"
  on users for select
  using (public.is_admin_user());

-- Scores table policies
create policy "Users can read own scores"
  on scores for select
  using (auth.uid() = user_id);

create policy "Users can insert own scores"
  on scores for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own scores"
  on scores for delete
  using (auth.uid() = user_id);

create policy "Admins can read all scores"
  on scores for select
  using (public.is_admin_user());

-- Charities table policies
create policy "Everyone can read active charities"
  on charities for select
  using (is_active = true);

create policy "Admins can manage charities"
  on charities for all
  using (public.is_admin_user());

-- Draws table policies
create policy "Everyone can read published draws"
  on draws for select
  using (status = 'published');

create policy "Authenticated users can read scheduled draws"
  on draws for select
  using (auth.uid() is not null);

create policy "Admins can manage draws"
  on draws for all
  using (public.is_admin_user());

-- Winners table policies
create policy "Users can read own winnings"
  on winners for select
  using (auth.uid() = user_id);

create policy "Admins can manage winners"
  on winners for all
  using (public.is_admin_user());

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to automatically create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create user profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger for users table
create trigger update_users_updated_at
  before update on users
  for each row execute procedure update_updated_at_column();

-- =====================================================
-- STORAGE
-- =====================================================

-- Create storage bucket for winner proofs
insert into storage.buckets (id, name, public) 
values ('winner-proofs', 'winner-proofs', false)
on conflict (id) do nothing;

-- Storage policies
create policy "Users can upload own proofs"
  on storage.objects for insert
  with check (
    bucket_id = 'winner-proofs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can read own proofs"
  on storage.objects for select
  using (
    bucket_id = 'winner-proofs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Admins can read all proofs"
  on storage.objects for select
  using (bucket_id = 'winner-proofs' and public.is_admin_user());

-- =====================================================
-- SAMPLE DATA
-- =====================================================

-- Insert sample charities
insert into charities (name, description, website_url, is_active) values
  ('Golf Foundation', 'Supporting youth golf programs and education initiatives.', 'https://golffoundation.example', true),
  ('Green Course Initiative', 'Environmental conservation for golf courses and wildlife habitats.', 'https://greencourse.example', true),
  ('Fairway Health', 'Using golf as therapy for physical and mental health recovery.', 'https://fairwayhealth.example', true),
  ('Junior Golf Academy', 'Teaching life skills through golf to underprivileged youth.', 'https://juniorgolf.example', true)
on conflict do nothing;

-- Insert sample draw
insert into draws (draw_date, draw_type, status, total_pool, jackpot_rollover) values
  (current_date + interval '30 days', 'random', 'scheduled', 5000, 1000)
on conflict do nothing;

-- =====================================================
-- INDEXES
-- =====================================================

create index if not exists idx_scores_user_id on scores(user_id);
create index if not exists idx_scores_date on scores(date);
create index if not exists idx_winners_user_id on winners(user_id);
create index if not exists idx_winners_draw_id on winners(draw_id);
create index if not exists idx_winners_status on winners(status);
create index if not exists idx_draws_status on draws(status);
create index if not exists idx_draws_date on draws(draw_date);
create index if not exists idx_users_subscription on users(subscription_status);
