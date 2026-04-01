# Golf Charity Subscription Platform - Project Summary

## Overview

This is a full-stack subscription-based golf platform that combines:

- **Performance Tracking**: Enter and manage golf scores (Stableford format)
- **Monthly Prize Draws**: Win from prize pools based on score matches
- **Charitable Giving**: Support verified charities with every subscription

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  React + TypeScript + Vite + Tailwind CSS + shadcn/ui       │
├─────────────────────────────────────────────────────────────┤
│  Pages:        Components:       Services:      Contexts:   │
│  - Home        - Navigation      - Supabase     - Auth      │
│  - Login       - UI (shadcn)                                    │
│  - Register    - ProtectedRoute                               │
│  - Dashboard   - AdminRoute                                   │
│  - Admin                                                    │
│  - Charities                                                │
│  - Draws                                                    │
│  - Subscription                                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                               │
│                    Supabase Platform                         │
├─────────────────────────────────────────────────────────────┤
│  Database:         Auth:           Storage:                 │
│  - users           - Email/Pass    - winner-proofs          │
│  - scores          - Magic Link                             │
│  - charities       - OAuth (optional)                       │
│  - draws                                                    │
│  - winners                                                  │
└─────────────────────────────────────────────────────────────┘
```

## Key Features Implemented

### 1. User Authentication

- Email/password registration and login
- Protected routes for authenticated users
- Admin-only routes for back-office access
- Session management with Supabase Auth

### 2. Score Management

- Enter scores (1-45, Stableford format)
- Automatic rolling 5-score history
- Date tracking for each score
- Score validation

### 3. Monthly Draw System

- Scheduled monthly draws
- Random number generation (5 numbers)
- Prize pool distribution:
    - 5-match: 40% (with rollover)
    - 4-match: 35%
    - 3-match: 25%
- Draw results tracking

### 4. Charity Integration

- Charity directory with search
- Select charity during registration
- Configurable contribution (10%-100%)
- Track total donations per charity

### 5. Winner Verification

- Proof upload for winners
- Admin review workflow
- Approval/rejection system
- Payout tracking

### 6. User Dashboard

- Subscription status
- Score entry and history
- Selected charity info
- Participation summary
- Winnings overview

### 7. Admin Dashboard

- User management
- Draw management
- Charity management
- Winner verification
- Reports & analytics

## File Structure

```
golf-charity-platform/
├── public/                     # Static assets
│   └── vite.svg
├── src/
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   └── tabs.tsx
│   │   ├── AdminRoute.tsx    # Admin access control
│   │   ├── Layout.tsx        # Page layout wrapper
│   │   ├── Navigation.tsx    # Top navigation bar
│   │   └── ProtectedRoute.tsx # Auth access control
│   ├── contexts/             # React contexts
│   │   └── AuthContext.tsx   # Authentication state
│   ├── lib/                  # Utility functions
│   │   └── utils.ts          # Helper functions
│   ├── pages/                # Page components
│   │   ├── AdminDashboard.tsx
│   │   ├── Charities.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Draws.tsx
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Subscription.tsx
│   ├── services/             # API services
│   │   └── supabase.ts       # Supabase client & functions
│   ├── types/                # TypeScript types
│   │   └── index.ts          # Type definitions
│   ├── App.tsx               # Main app component
│   ├── index.css             # Global styles
│   └── main.tsx              # Entry point
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore rules
├── DEPLOYMENT.md             # Deployment guide
├── index.html                # HTML entry point
├── package.json              # Dependencies
├── postcss.config.js         # PostCSS config
├── README.md                 # Project documentation
├── supabase-setup.sql        # Database setup script
├── tailwind.config.js        # Tailwind CSS config
├── TESTING.md                # Testing guide
├── tsconfig.json             # TypeScript config
├── tsconfig.node.json        # TypeScript node config
└── vite.config.ts            # Vite config
```

## Database Schema

### users

| Column                       | Type | Description                                   |
| ---------------------------- | ---- | --------------------------------------------- |
| id                           | uuid | Primary key, references auth.users            |
| email                        | text | User email                                    |
| name                         | text | User full name                                |
| role                         | text | 'user' or 'admin'                             |
| subscription_status          | text | 'active', 'inactive', 'cancelled', 'past_due' |
| subscription_plan            | text | 'monthly' or 'yearly'                         |
| charity_id                   | uuid | Selected charity                              |
| charity_contribution_percent | int  | 10-100                                        |

### scores

| Column  | Type | Description       |
| ------- | ---- | ----------------- |
| id      | uuid | Primary key       |
| user_id | uuid | Reference to user |
| score   | int  | 1-45 (Stableford) |
| date    | date | Score date        |

### charities

| Column         | Type    | Description         |
| -------------- | ------- | ------------------- |
| id             | uuid    | Primary key         |
| name           | text    | Charity name        |
| description    | text    | Charity description |
| total_received | decimal | Total donations     |
| is_active      | boolean | Active status       |

### draws

| Column           | Type    | Description                                      |
| ---------------- | ------- | ------------------------------------------------ |
| id               | uuid    | Primary key                                      |
| draw_date        | date    | Draw date                                        |
| numbers          | int[]   | Winning numbers                                  |
| draw_type        | text    | 'random' or 'algorithmic'                        |
| status           | text    | 'scheduled', 'running', 'completed', 'published' |
| jackpot_rollover | decimal | Rollover amount                                  |
| total_pool       | decimal | Prize pool                                       |

### winners

| Column       | Type    | Description                               |
| ------------ | ------- | ----------------------------------------- |
| id           | uuid    | Primary key                               |
| draw_id      | uuid    | Reference to draw                         |
| user_id      | uuid    | Reference to user                         |
| match_count  | int     | 3, 4, or 5                                |
| prize_amount | decimal | Prize amount                              |
| status       | text    | 'pending', 'verified', 'rejected', 'paid' |
| proof_url    | text    | Proof image URL                           |

## Environment Variables

```env
# Supabase (Required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Razorpay (Optional)
VITE_RAZORPAY_KEY_ID=rzp_test_...

# App URL
VITE_APP_URL=http://localhost:5173
```

## Quick Start

1. **Install dependencies**

    ```bash
    npm install
    ```

2. **Set up environment variables**

    ```bash
    cp .env.example .env
    # Edit .env with your Supabase credentials
    ```

3. **Set up database**
    - Run `supabase-setup.sql` in Supabase SQL Editor

4. **Start development server**

    ```bash
    npm run dev
    ```

5. **Open browser**
   Navigate to `http://localhost:5173`

## Deployment

### To Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables
4. Deploy

See `DEPLOYMENT.md` for detailed instructions.

## Testing

See `TESTING.md` for comprehensive testing checklist.

### Key Test Scenarios

1. **User Flow**
    - Register → Login → Enter Scores → View Draws → Check Winnings

2. **Admin Flow**
    - Login as Admin → Manage Users → Create Draw → Verify Winners

3. **Edge Cases**
    - 5-score rolling limit
    - Invalid score validation
    - Draw with no winners (rollover)

## Customization

### Adding New Charities

1. Login as admin
2. Go to Admin Dashboard → Charities
3. Click "Add Charity"
4. Fill in details

### Creating Draws

1. Login as admin
2. Go to Admin Dashboard → Draws
3. Click "Create Draw"
4. Set date and type

### Modifying Prize Distribution

Edit the draw logic in `supabase-setup.sql` or create a custom function.

## Security Considerations

1. **RLS Policies**: All tables have Row Level Security enabled
2. **Authentication**: Supabase Auth with secure session management
3. **Input Validation**: Client and server-side validation
4. **File Uploads**: Restricted to authenticated users only

## Performance Optimizations

1. **Database Indexes**: Optimized for common queries
2. **Lazy Loading**: Components loaded on demand
3. **Image Optimization**: Storage bucket for proofs
4. **Caching**: Supabase caching for repeated queries

## Future Enhancements

Potential features to add:

1. **Razorpay Integration**: Full payment processing
2. **Email Notifications**: Draw reminders, winner alerts
3. **Mobile App**: React Native version
4. **Analytics**: Detailed reporting dashboard
5. **Social Features**: Friend groups, leaderboards
6. **Multi-language**: i18n support
7. **Dark Mode**: Theme switching

## Troubleshooting

### Common Issues

**Build fails**

- Check Node.js version (18+)
- Delete `node_modules` and reinstall

**Supabase connection fails**

- Verify URL and anon key
- Check RLS policies

**Auth not working**

- Verify redirect URLs in Supabase
- Check auth session

## Support

For issues or questions:

- Check `README.md`
- Review `DEPLOYMENT.md`
- Consult `TESTING.md`

## License

MIT License - Feel free to use and modify.

---

**Built with**: React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Supabase

**Author**: Digital Heroes Trainee Selection Project
