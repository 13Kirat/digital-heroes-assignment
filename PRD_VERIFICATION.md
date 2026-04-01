# PRD Verification Matrix (Code-Based)

Date: 2026-04-01
Verification method: source-code inspection + production build check (`npm run build`)

## Overall Status

- Build status: PASS
- Project completeness claim: PARTIAL
- Deployment readiness: PARTIAL (builds, but some PRD features remain partial or not implemented)

## Critical Verification Summary

| Area                                          | Status  | Notes                                                                                                |
| --------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| TypeScript build                              | PASS    | `npm run build` succeeds                                                                             |
| Registration persistence (charity + % + plan) | PASS    | Registration now persists selected charity and contribution percentage, then activates selected plan |
| Subscription activation flow                  | PASS    | Authenticated users can activate monthly/yearly plan from Subscription page                          |
| Dashboard access control for non-subscribers  | PASS    | Protected route now redirects inactive users to Subscription page                                    |
| Draw winner generation/distribution           | PASS    | Publish flow now computes match tiers and inserts winner records with split logic                    |
| Jackpot rollover when no 5-match winner       | PASS    | 5-match pool rolls into next scheduled draw                                                          |
| Winner proof upload UX                        | PASS    | User dashboard now has proof upload action on eligible winnings                                      |
| Winner proof storage security                 | PASS    | Uploads are user-folder scoped and read policy is owner-only                                         |
| Admin proof review rendering                  | PASS    | Admin loads signed URL for proof preview                                                             |
| Stripe payment processing                     | FAIL    | No real Stripe checkout/payment intent flow implemented                                              |
| Email notifications                           | FAIL    | No email service integration (SMTP/SendGrid/Resend/etc.)                                             |
| Independent donation flow                     | FAIL    | No separate donation module/UI                                                                       |
| Admin score edit UI                           | PARTIAL | APIs exist; admin UI editing workflow still missing                                                  |

## Requirement-by-Requirement Matrix

### 1) Subscription & Payment

| Requirement                          | Status | Evidence                                                                                  |
| ------------------------------------ | ------ | ----------------------------------------------------------------------------------------- |
| Monthly/yearly plans visible         | PASS   | `app/src/pages/Subscription.tsx`                                                          |
| Activate subscription from app flow  | PASS   | `app/src/pages/Subscription.tsx`, `app/src/services/supabase.ts#createSubscription`       |
| Registration carries selected plan   | PASS   | `app/src/pages/Register.tsx`, `app/src/contexts/AuthContext.tsx`                          |
| Access restricted for inactive users | PASS   | `app/src/components/ProtectedRoute.tsx`                                                   |
| Real Stripe gateway integration      | FAIL   | Stripe packages exist in `package.json`, but no checkout/payment runtime flow in app code |

### 2) Score Management

| Requirement                   | Status  | Evidence                                                                            |
| ----------------------------- | ------- | ----------------------------------------------------------------------------------- |
| Score range 1-45 validation   | PASS    | `app/src/pages/Dashboard.tsx`, DB constraint in `app/supabase-setup.sql`            |
| Rolling latest 5 scores       | PASS    | `app/src/services/supabase.ts#addScore`                                             |
| Reverse chronological display | PASS    | `app/src/services/supabase.ts#getUserScores`                                        |
| Admin score edit              | PARTIAL | Service helpers exist (`updateScore`, `deleteScore`), no dedicated admin editing UI |

### 3) Draw & Prize Engine

| Requirement                           | Status | Evidence                                                |
| ------------------------------------- | ------ | ------------------------------------------------------- |
| Draw simulation                       | PASS   | `app/src/pages/AdminDashboard.tsx`, `runDrawSimulation` |
| Random + algorithmic simulation modes | PASS   | `app/src/services/supabase.ts#runDrawSimulation`        |
| Publish draw results                  | PASS   | `app/src/services/supabase.ts#publishDrawResults`       |
| Winner generation (3/4/5 matches)     | PASS   | `app/src/services/supabase.ts#publishDrawResults`       |
| 25/35/40 pool split                   | PASS   | `app/src/services/supabase.ts#publishDrawResults`       |
| Equal split per tier                  | PASS   | `app/src/services/supabase.ts#publishDrawResults`       |
| 5-match rollover when unclaimed       | PASS   | `app/src/services/supabase.ts#publishDrawResults`       |

### 4) Charity System

| Requirement                      | Status | Evidence                                           |
| -------------------------------- | ------ | -------------------------------------------------- |
| Charity selection at signup      | PASS   | `app/src/pages/Register.tsx`                       |
| Charity contribution % at signup | PASS   | `app/src/pages/Register.tsx`                       |
| Persist charity + % to profile   | PASS   | `app/src/pages/Register.tsx` + `updateUserProfile` |
| Charity listing/search           | PASS   | `app/src/pages/Charities.tsx`                      |
| Independent donation flow        | FAIL   | No separate donation feature/page/service          |

### 5) Winner Verification

| Requirement                  | Status  | Evidence                                                                        |
| ---------------------------- | ------- | ------------------------------------------------------------------------------- |
| User proof upload            | PASS    | `app/src/pages/Dashboard.tsx`, `app/src/services/supabase.ts#uploadWinnerProof` |
| Admin proof preview          | PASS    | `app/src/pages/AdminDashboard.tsx`, `getWinnerProofSignedUrl`                   |
| Approve/Reject workflow      | PASS    | `app/src/pages/AdminDashboard.tsx`, `verifyWinner`                              |
| Payout mark-as-paid workflow | PARTIAL | Service exists (`markPayoutCompleted`), but no active UI action currently wired |

### 6) Security & Data Access

| Requirement                          | Status | Evidence                                               |
| ------------------------------------ | ------ | ------------------------------------------------------ |
| Auth-protected dashboard             | PASS   | `app/src/components/ProtectedRoute.tsx`                |
| Admin-only admin panel               | PASS   | `app/src/components/AdminRoute.tsx`                    |
| RLS configured on core tables        | PASS   | `app/supabase-setup.sql`                               |
| Winner proof object ownership policy | PASS   | Updated storage policies in `app/supabase-setup.sql`   |
| Signed URL proof viewing             | PASS   | `app/src/services/supabase.ts#getWinnerProofSignedUrl` |

### 7) Build, Quality, and Readiness

| Requirement                                  | Status  | Evidence                                                                                         |
| -------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| App compiles cleanly                         | PASS    | `npm run build` succeeds                                                                         |
| Docs reflect exact implementation state      | PASS    | This file replaces prior overstated 100% claims                                                  |
| Fully production-ready against all PRD items | PARTIAL | Main missing items: Stripe runtime integration, email notifications, independent donation module |

## Final Assessment

- The project is now technically stable (build passes) and significantly closer to PRD intent.
- Major gaps from prior state (registration persistence, subscription activation, draw winner distribution, proof upload UX/security) have been implemented.
- Remaining gaps are product-integrations/features rather than core app stability:
    - Stripe checkout/payment pipeline
    - Email notification system
    - Independent donation feature
    - Admin UI action for payout completion and score editing

## Recommended Next Steps

1. Implement Stripe checkout session/payment intent flow and webhook handling.
2. Add email notifications for signup verification reminders, draw publication, and winner status updates.
3. Add independent donation flow (UI + DB + payment integration).
4. Wire admin actions for payout completion and score editing.
