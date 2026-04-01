import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Mail, Lock, User, Heart } from 'lucide-react'
import { toast } from 'sonner'
import { useEffect } from 'react'
import { createSubscription, getCharities, updateUserProfile } from '@/services/supabase'
import type { Charity } from '@/types'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [charityId, setCharityId] = useState('')
  const [charityPercent, setCharityPercent] = useState('10')
  const [charities, setCharities] = useState<Charity[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const selectedPlan = searchParams.get('plan') === 'yearly' ? 'yearly' : 'monthly'

  useEffect(() => {
    loadCharities()
  }, [])

  async function loadCharities() {
    const data = await getCharities()
    setCharities(data)
    if (data.length > 0) {
      setCharityId(data[0].id)
    } else {
      setCharityId('')
      toast.error('No charities available right now. You can still create an account and choose later.')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const { error, userId } = await register(email, password, name, {
      charityId: charityId || undefined,
      charityContributionPercent: parseInt(charityPercent, 10),
      plan: selectedPlan,
    })

    if (error) {
      toast.error(error.message || 'Failed to create account')
    } else {
      if (userId) {
        const profileUpdates: { charity_id?: string; charity_contribution_percent: number } = {
          charity_contribution_percent: parseInt(charityPercent, 10),
        }
        if (charityId) {
          profileUpdates.charity_id = charityId
        }

        await updateUserProfile(userId, profileUpdates)
        await createSubscription(userId, selectedPlan)
      }
      toast.success('Account created! Please check your email to verify.')
      navigate('/login')
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-secondary/30">
      <Card className="w-full max-w-lg mx-auto card-shadow">
        <CardHeader className="text-center">
          <CardTitle className="font-heading text-3xl">Start Your Journey</CardTitle>
          <CardDescription>Create your account and start making a difference</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  minLength={8}
                />
              </div>
              <p className="text-xs text-muted-foreground">Must be at least 8 characters</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="charity">Choose Your Charity</Label>
              <div className="relative">
                <Heart className="absolute left-3 top-3 h-5 w-5 text-muted-foreground z-10" />
                <Select value={charityId} onValueChange={setCharityId}>
                  <SelectTrigger className="pl-10">
                    <SelectValue placeholder="Select a charity" />
                  </SelectTrigger>
                  <SelectContent>
                    {charities.map((charity) => (
                      <SelectItem key={charity.id} value={charity.id}>
                        {charity.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="charity-percent">Charity Contribution</Label>
              <Select value={charityPercent} onValueChange={setCharityPercent}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10% (Minimum)</SelectItem>
                  <SelectItem value="15">15%</SelectItem>
                  <SelectItem value="20">20%</SelectItem>
                  <SelectItem value="25">25%</SelectItem>
                  <SelectItem value="50">50%</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Percentage of your subscription that goes to charity
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link to="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
