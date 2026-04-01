export interface User {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
  subscription_status: 'active' | 'inactive' | 'cancelled' | 'past_due'
  subscription_plan: 'monthly' | 'yearly' | null
  subscription_start_date: string | null
  subscription_end_date: string | null
  charity_id: string | null
  charity_contribution_percent: number
  created_at: string
  updated_at: string
}

export interface Score {
  id: string
  user_id: string
  score: number
  date: string
  created_at: string
}

export interface Charity {
  id: string
  name: string
  description: string
  logo_url: string | null
  website_url: string | null
  total_received: number
  is_active: boolean
  created_at: string
}

export interface Draw {
  id: string
  draw_date: string
  numbers: number[]
  draw_type: 'random' | 'algorithmic'
  status: 'scheduled' | 'running' | 'completed' | 'published'
  jackpot_rollover: number
  total_pool: number
  created_at: string
  published_at: string | null
}

export interface Winner {
  id: string
  draw_id: string
  user_id: string
  match_count: number
  prize_amount: number
  status: 'pending' | 'verified' | 'rejected' | 'paid'
  proof_url: string | null
  verified_at: string | null
  paid_at: string | null
  created_at: string
  user?: User
  draw?: Draw
}

export interface SubscriptionPlan {
  id: string
  name: string
  price: number
  interval: 'month' | 'year'
  description: string
  features: string[]
}

export interface DashboardStats {
  totalUsers: number
  totalSubscribers: number
  totalPrizePool: number
  totalCharityContributions: number
  activeDraws: number
  pendingVerifications: number
}

export interface UserDashboardData {
  subscription: {
    status: string
    plan: string | null
    renewalDate: string | null
  }
  scores: Score[]
  charity: Charity | null
  charityContribution: number
  participation: {
    drawsEntered: number
    upcomingDraws: number
  }
  winnings: {
    total: number
    pending: number
    history: Winner[]
  }
}
