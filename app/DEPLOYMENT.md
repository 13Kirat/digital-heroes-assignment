# Deployment Guide

## Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Vercel Account**: Create a free account at [vercel.com](https://vercel.com)
3. **Git Repository**: Push your code to GitHub, GitLab, or Bitbucket

## Step 1: Set Up Supabase

### Create a New Project

1. Log in to Supabase Dashboard
2. Click "New Project"
3. Choose your organization
4. Enter project name: `golf-charity-platform`
5. Set a secure database password
6. Choose region closest to your users
7. Click "Create new project"

### Run Database Setup

1. Once your project is created, go to the SQL Editor
2. Click "New query"
3. Copy and paste the entire contents of `supabase-setup.sql`
4. Click "Run"

### Get API Credentials

1. Go to Project Settings → API
2. Copy the following values:
   - **Project URL**: `https://xxxxxx.supabase.co`
   - **anon public**: `eyJ...`

### Set Up Authentication

1. Go to Authentication → Settings
2. Under "Site URL", add:
   - Development: `http://localhost:5173`
   - Production: `https://your-domain.vercel.app`
3. Under "Redirect URLs", add:
   - `http://localhost:5173/*`
   - `https://your-domain.vercel.app/*`

### Create Admin User

1. Go to Authentication → Users
2. Click "Add user"
3. Create your admin account
4. Run this SQL to make the user an admin:

```sql
update users 
set role = 'admin' 
where email = 'your-admin-email@example.com';
```

## Step 2: Deploy to Vercel

### Connect Repository

1. Log in to Vercel Dashboard
2. Click "Add New Project"
3. Import your Git repository
4. Select the `golf-charity-platform` repository

### Configure Project

1. **Framework Preset**: Select "Vite"
2. **Root Directory**: `./` (if your code is in root)
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`

### Environment Variables

Add these environment variables in Vercel:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Deploy

1. Click "Deploy"
2. Wait for the build to complete
3. Your app will be live at `https://your-project.vercel.app`

## Step 3: Configure Custom Domain (Optional)

1. In Vercel Dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

## Step 4: Post-Deployment Checklist

### Test User Flow
- [ ] Sign up as a new user
- [ ] Log in
- [ ] Enter scores
- [ ] View draws
- [ ] Check dashboard

### Test Admin Flow
- [ ] Log in as admin
- [ ] View all users
- [ ] Add a charity
- [ ] Create a draw
- [ ] Verify winner (if applicable)

### Verify Features
- [ ] Subscription plans display correctly
- [ ] Charity directory loads
- [ ] Draw results show
- [ ] User dashboard functional
- [ ] Admin panel accessible

## Troubleshooting

### Build Failures

**Error**: `Cannot find module '@/components/ui/button'`
- Solution: Make sure path aliases are configured in `vite.config.ts`

**Error**: `Supabase URL is required`
- Solution: Verify environment variables are set in Vercel

### Runtime Errors

**Error**: `Failed to fetch`
- Check Supabase URL is correct
- Verify RLS policies allow the operation

**Error**: `Authentication required`
- Check user is logged in
- Verify auth session is valid

### Database Issues

**Error**: `relation "users" does not exist`
- Run the SQL setup script again
- Check for any errors in the SQL execution

## Updating the Application

### Code Updates

1. Push changes to your Git repository
2. Vercel will automatically redeploy

### Database Updates

1. Go to Supabase SQL Editor
2. Run migration scripts
3. Test in development first

### Environment Variable Updates

1. Go to Vercel Dashboard → Project Settings → Environment Variables
2. Update values as needed
3. Redeploy the application

## Monitoring

### Supabase Monitoring

1. Go to Supabase Dashboard → Database → Reports
2. Monitor:
   - Active connections
   - Query performance
   - Storage usage

### Vercel Analytics

1. Go to Vercel Dashboard → Analytics
2. Monitor:
   - Page views
   - Core Web Vitals
   - Error rates

## Security Considerations

1. **Never commit `.env` files**
2. **Rotate API keys regularly**
3. **Enable 2FA on Supabase and Vercel**
4. **Review RLS policies periodically**
5. **Monitor authentication logs**

## Support

For issues or questions:
- Supabase Docs: https://supabase.com/docs
- Vercel Docs: https://vercel.com/docs
- React Docs: https://react.dev
