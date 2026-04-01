# Testing Guide

## Manual Testing Checklist

### Authentication

#### User Registration
- [ ] Navigate to `/register`
- [ ] Fill in name, email, password
- [ ] Select a charity
- [ ] Choose contribution percentage
- [ ] Submit form
- [ ] Verify success message
- [ ] Check email for verification (if enabled)

#### User Login
- [ ] Navigate to `/login`
- [ ] Enter valid credentials
- [ ] Submit form
- [ ] Verify redirect to dashboard
- [ ] Check navigation shows logged-in state

#### Logout
- [ ] Click logout button
- [ ] Verify redirect to home
- [ ] Check navigation shows logged-out state

### User Dashboard

#### Score Management
- [ ] Navigate to `/dashboard`
- [ ] Click "Scores" tab
- [ ] Add a new score (1-45)
- [ ] Verify score appears in list
- [ ] Add 5 more scores
- [ ] Verify oldest score is removed (rolling 5)
- [ ] Try adding invalid score (0, 46, etc.)
- [ ] Verify error message

#### Draw Participation
- [ ] View upcoming draws
- [ ] Verify draw date displays correctly
- [ ] Check prize pool amount

#### Charity Information
- [ ] Click "Charity" tab
- [ ] Verify charity name displays
- [ ] Check contribution percentage
- [ ] Verify total received amount

#### Winnings
- [ ] Click "Winnings" tab
- [ ] Verify total winnings display
- [ ] Check pending amount
- [ ] View winnings history (if any)

### Public Pages

#### Home Page
- [ ] Navigate to `/`
- [ ] Verify hero section displays
- [ ] Check "How It Works" section
- [ ] Verify prize pool information
- [ ] Check charity impact section
- [ ] Test CTA buttons

#### Charities Page
- [ ] Navigate to `/charities`
- [ ] Verify charity cards display
- [ ] Test search functionality
- [ ] Check charity details
- [ ] Verify stats (total charities, donations)

#### Draws Page
- [ ] Navigate to `/draws`
- [ ] Check upcoming draws tab
- [ ] View results tab
- [ ] Verify winning numbers display
- [ ] Check prize distribution
- [ ] View winners list

#### Subscription Page
- [ ] Navigate to `/subscription`
- [ ] Verify monthly/yearly toggle
- [ ] Check plan features
- [ ] Test CTA buttons
- [ ] Verify pricing displays correctly

### Admin Dashboard

#### Access Control
- [ ] Login as regular user
- [ ] Try accessing `/admin`
- [ ] Verify redirect or access denied
- [ ] Login as admin user
- [ ] Verify admin dashboard loads

#### User Management
- [ ] View all users list
- [ ] Check user details (name, email, status)
- [ ] Verify subscription status badges
- [ ] Check role badges

#### Charity Management
- [ ] View charities list
- [ ] Click "Add Charity"
- [ ] Fill in charity details
- [ ] Submit form
- [ ] Verify charity appears in list
- [ ] Test delete charity

#### Draw Management
- [ ] View draws list
- [ ] Click "Create Draw"
- [ ] Set draw date
- [ ] Choose draw type
- [ ] Submit form
- [ ] Verify draw appears in list

#### Winner Verification
- [ ] View pending verifications
- [ ] Click "Review" on a winner
- [ ] View proof image
- [ ] Test approve/reject
- [ ] Verify status updates

#### Reports & Stats
- [ ] Check total users count
- [ ] Verify subscribers count
- [ ] Check total prize pool
- [ ] Verify charity contributions
- [ ] Check active draws count
- [ ] Verify pending verifications

## Responsive Testing

### Desktop (1920x1080)
- [ ] All pages display correctly
- [ ] Navigation is horizontal
- [ ] Cards are in multi-column layout

### Tablet (768x1024)
- [ ] All pages display correctly
- [ ] Navigation may collapse
- [ ] Cards adjust to 2 columns

### Mobile (375x667)
- [ ] All pages display correctly
- [ ] Navigation is hamburger menu
- [ ] Cards are single column
- [ ] Touch targets are adequate size

## Browser Testing

### Chrome
- [ ] All features work
- [ ] No console errors
- [ ] Smooth animations

### Firefox
- [ ] All features work
- [ ] No console errors
- [ ] Smooth animations

### Safari
- [ ] All features work
- [ ] No console errors
- [ ] Smooth animations

### Edge
- [ ] All features work
- [ ] No console errors
- [ ] Smooth animations

## Performance Testing

### Page Load Times
- [ ] Home page loads < 3s
- [ ] Dashboard loads < 3s
- [ ] Charities page loads < 3s
- [ ] Draws page loads < 3s

### API Response Times
- [ ] Login < 2s
- [ ] Score submission < 1s
- [ ] Charity list < 1s
- [ ] Draw results < 1s

## Security Testing

### Authentication
- [ ] Cannot access protected routes when logged out
- [ ] Cannot access admin routes as regular user
- [ ] Password is not visible in network requests
- [ ] Session expires appropriately

### Data Protection
- [ ] Users can only see their own scores
- [ ] Users can only see their own winnings
- [ ] Admin can see all data
- [ ] RLS policies are enforced

## Error Handling

### Network Errors
- [ ] Handle offline state gracefully
- [ ] Show appropriate error messages
- [ ] Allow retry actions

### Validation Errors
- [ ] Invalid email format
- [ ] Password too short
- [ ] Score out of range
- [ ] Missing required fields

## Accessibility Testing

### Keyboard Navigation
- [ ] All interactive elements are focusable
- [ ] Tab order is logical
- [ ] Enter/Space activates buttons
- [ ] Escape closes modals

### Screen Readers
- [ ] Images have alt text
- [ ] Form labels are associated
- [ ] Headings are properly structured
- [ ] ARIA labels where needed

### Visual
- [ ] Color contrast meets WCAG 2.1 AA
- [ ] Text is readable at 200% zoom
- [ ] Focus indicators are visible

## Database Testing

### Data Integrity
- [ ] User creation creates profile
- [ ] Scores are linked to users
- [ ] Winnings are linked to draws
- [ ] Charity totals update correctly

### Constraints
- [ ] Cannot have more than 5 scores per user
- [ ] Score must be 1-45
- [ ] Charity contribution >= 10%
- [ ] Match count must be 3, 4, or 5

## Edge Cases

### User Scenarios
- [ ] User with no scores
- [ ] User with exactly 5 scores
- [ ] User with no winnings
- [ ] User with cancelled subscription

### Draw Scenarios
- [ ] Draw with no winners
- [ ] Draw with multiple winners
- [ ] Draw with rollover jackpot
- [ ] Draw with very large pool

### Charity Scenarios
- [ ] Charity with no donors
- [ ] Charity with large total received
- [ ] Inactive charity (should not display)

## Regression Testing

After each update, verify:
- [ ] All previous functionality still works
- [ ] No new console errors
- [ ] No broken links
- [ ] No visual regressions
- [ ] Performance hasn't degraded

## Bug Reporting Template

```
**Title**: Brief description

**Steps to Reproduce**:
1. Step one
2. Step two
3. Step three

**Expected Result**: What should happen

**Actual Result**: What actually happens

**Environment**:
- Browser: Chrome 120
- OS: macOS 14
- Screen: 1920x1080

**Screenshots**: (if applicable)

**Console Errors**: (if any)
```
