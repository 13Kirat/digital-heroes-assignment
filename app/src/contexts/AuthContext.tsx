import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase, getCurrentUser, getUserProfile } from '@/services/supabase'
import type { User } from '@/types'
import type { User as SupabaseAuthUser } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ error: Error | null; user: User | null }>
  register: (
    email: string,
    password: string,
    name: string,
    metadata?: {
      charityId?: string
      charityContributionPercent?: number
      plan?: 'monthly' | 'yearly'
    }
  ) => Promise<{ error: Error | null; userId: string | null }>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  function buildFallbackUser(authUser: SupabaseAuthUser): User {
    return {
      id: authUser.id,
      email: authUser.email || '',
      name: (authUser.user_metadata?.name as string) || authUser.email?.split('@')[0] || 'User',
      role: 'user',
      subscription_status: 'inactive',
      subscription_plan: null,
      subscription_start_date: null,
      subscription_end_date: null,
      charity_id: null,
      charity_contribution_percent: 10,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  }

  useEffect(() => {
    // Check for existing session
    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const fallback = buildFallbackUser(session.user)
        setUser((prev) => prev || fallback)
        void hydrateUserFromProfile(session.user, fallback)
      } else {
        setUser(null)
      }
      setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function checkUser() {
    try {
      const authUser = await getCurrentUser()
      if (authUser) {
        const fallback = buildFallbackUser(authUser)
        setUser(fallback)
        await hydrateUserFromProfile(authUser, fallback)
      }
    } catch (error) {
      console.error('Error checking user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function hydrateUserFromProfile(authUser: SupabaseAuthUser, fallback: User) {
    try {
      const profile = await getUserProfile(authUser.id)
      setUser(profile || fallback)
    } catch {
      setUser(fallback)
    }
  }

  async function login(email: string, password: string) {
    setIsLoading(true)
    let resolvedUser: User | null = null

    try {
      const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) => {
        setTimeout(() => {
          resolve({
            data: null,
            error: new Error('Login request timed out. Please check your internet connection and Supabase project status.'),
          })
        }, 15000)
      })

      const authResult = await Promise.race([
        supabase.auth.signInWithPassword({ email, password }),
        timeoutPromise,
      ])

      const { data, error } = authResult as Awaited<ReturnType<typeof supabase.auth.signInWithPassword>> | { data: null; error: Error }

      if (!error && data?.user) {
        const fallback = buildFallbackUser(data.user)
        resolvedUser = fallback
        setUser(resolvedUser)
        void hydrateUserFromProfile(data.user, fallback)
      }

      return { error: error || null, user: resolvedUser }
    } catch (error) {
      return { error: error as Error, user: null }
    } finally {
      setIsLoading(false)
    }
  }

  async function register(
    email: string,
    password: string,
    name: string,
    metadata?: {
      charityId?: string
      charityContributionPercent?: number
      plan?: 'monthly' | 'yearly'
    }
  ) {
    setIsLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          charity_id: metadata?.charityId,
          charity_contribution_percent: metadata?.charityContributionPercent,
          plan: metadata?.plan,
        }
      }
    })
    setIsLoading(false)
    return { error, userId: data.user?.id || null }
  }

  async function logout() {
    await supabase.auth.signOut()
    setUser(null)
  }

  async function refreshUser() {
    if (user?.id) {
      const profile = await getUserProfile(user.id)
      setUser(profile || user)
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
