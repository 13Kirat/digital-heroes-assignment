# Golf Charity Subscription Platform

A full-stack subscription-based golf platform combining performance tracking, monthly prize draws, and charitable giving.

## Features

- **Subscription System**: Monthly and yearly plans with Razorpay integration
- **Score Management**: Enter and track your last 5 golf scores (Stableford format)
- **Monthly Draws**: Automated draw system with 3/4/5 number match tiers
- **Charity Integration**: Support verified charities with configurable contribution percentages
- **Winner Verification**: Secure proof upload and admin review system
- **User Dashboard**: Track subscriptions, scores, winnings, and charity impact
- **Admin Dashboard**: Manage users, draws, charities, and winner verifications

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Payments**: Razorpay (optional)
- **Deployment**: Vercel-ready

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd golf-charity-platform
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Fill in your Supabase credentials:

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

### 3. Set Up Supabase Database

Run the following SQL in your Supabase SQL Editor:

```sql
-- Users table (extends Supabase auth.users)
create table users (
  id uuid references auth.users primary key,
  email text unique not null,
  name text not null,
  role text default 'user' check (role in ('user', 'admin')),
  subscription_status text default 'inactive' check (subscription_status in ('active', 'inactive', 'cancelled', 'past_due')),
  subscription_plan text check (subscription_plan in ('monthly', 'yearly')),
  subscription_start_date timestamptz,
  subscription_end_date timestamptz,
  charity_id uuid references charities(id),
  charity_contribution_percent integer default 10 check (charity_contribution_percent >= 10 and charity_contribution_percent <= 100),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Scores table
create table scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references users(id) on delete cascade not null,
  score integer not null check (score >= 1 and score <= 45),
  date date not null,
  created_at timestamptz default now()
);

-- Charities table
create table charities (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  logo_url text,
  website_url text,
  total_received decimal(10,2) default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Draws table
create table draws (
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
create table winners (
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

-- Enable RLS
alter table users enable row level security;
alter table scores enable row level security;
alter table charities enable row level security;
alter table draws enable row level security;
alter table winners enable row level security;

-- RLS Policies
-- Users can read their own profile
create policy "Users can read own profile"
  on users for select
  using (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update own profile"
  on users for update
  using (auth.uid() = id);

-- Users can read their own scores
create policy "Users can read own scores"
  on scores for select
  using (auth.uid() = user_id);

-- Users can insert their own scores
create policy "Users can insert own scores"
  on scores for insert
  with check (auth.uid() = user_id);

-- Users can delete their own scores
create policy "Users can delete own scores"
  on scores for delete
  using (auth.uid() = user_id);

-- Everyone can read active charities
create policy "Everyone can read active charities"
  on charities for select
  using (is_active = true);

-- Everyone can read published draws
create policy "Everyone can read published draws"
  on draws for select
  using (status = 'published');

-- Users can read their own winnings
create policy "Users can read own winnings"
  on winners for select
  using (auth.uid() = user_id);

-- Storage bucket for winner proofs
insert into storage.buckets (id, name, public)
values ('winner-proofs', 'winner-proofs', false);

-- Allow users to upload their own proofs
create policy "Users can upload own proofs"
  on storage.objects for insert
  with check (bucket_id = 'winner-proofs' and auth.uid()::text = (storage.foldername(name))[1]);
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Navigation.tsx  # Top navigation
│   ├── ProtectedRoute.tsx  # Auth-protected route wrapper
│   └── AdminRoute.tsx  # Admin-only route wrapper
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
│   └── utils.ts        # Helper functions
├── pages/              # Page components
│   ├── Home.tsx        # Landing page
│   ├── Login.tsx       # Sign in page
│   ├── Register.tsx    # Sign up page
│   ├── Dashboard.tsx   # User dashboard
│   ├── AdminDashboard.tsx  # Admin panel
│   ├── Charities.tsx   # Charity directory
│   ├── Draws.tsx       # Draw results
│   └── Subscription.tsx    # Pricing plans
├── services/           # API services
│   └── supabase.ts     # Supabase client & functions
├── types/              # TypeScript types
│   └── index.ts        # Type definitions
├── App.tsx             # Main app component
├── main.tsx            # Entry point
└── index.css           # Global styles
```

## Testing Checklist

### User Features

- [ ] User signup & login
- [ ] Subscription flow (view plans)
- [ ] Score entry - 5-score rolling logic
- [ ] View draw results
- [ ] Charity selection
- [ ] User Dashboard - all modules functional
- [ ] Responsive design on mobile and desktop

### Admin Features

- [ ] Admin login
- [ ] User management (view users)
- [ ] Draw system (view/create draws)
- [ ] Charity management (add/edit/delete)
- [ ] Winner verification flow
- [ ] Reports & analytics

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_URL=https://your-domain.vercel.app
```

## License

MIT License - feel free to use this project for your own purposes.

## Support

For questions or issues, please open a GitHub issue or contact the development team.
