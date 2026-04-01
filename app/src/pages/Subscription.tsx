import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles, Zap } from 'lucide-react'
import { toast } from 'sonner'
import { createSubscription } from '@/services/supabase'

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id?: string
  razorpay_signature?: string
}

interface RazorpayFailureResponse {
  error?: {
    code?: string
    description?: string
    source?: string
    step?: string
    reason?: string
    metadata?: {
      payment_id?: string
      order_id?: string
    }
  }
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  notes?: Record<string, string>
  handler: (response: RazorpayResponse) => void | Promise<void>
  modal?: {
    ondismiss?: () => void
  }
  theme?: {
    color?: string
  }
}

interface RazorpayInstance {
  open: () => void
  on: (event: 'payment.failed', callback: (response: RazorpayFailureResponse) => void) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance
  }
}

async function loadRazorpayScript() {
  if (window.Razorpay) {
    return true
  }

  return new Promise<boolean>((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true

    const timer = setTimeout(() => resolve(false), 15000)

    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)

    script.addEventListener('load', () => clearTimeout(timer), { once: true })
    script.addEventListener('error', () => clearTimeout(timer), { once: true })
  })
}

export default function Subscription() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user, isAuthenticated, refreshUser } = useAuth()
  const navigate = useNavigate()

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly',
      price: 12,
      interval: 'month',
      description: 'Perfect for trying us out',
      features: [
        'Enter all monthly draws',
        'Support your chosen charity',
        'Track your scores',
        'View draw results',
        'Cancel anytime',
      ],
      icon: <Zap className="h-6 w-6" />,
      popular: false,
    },
    {
      id: 'yearly',
      name: 'Yearly',
      price: 99,
      interval: 'year',
      description: 'Best value for regular players',
      features: [
        'Everything in Monthly',
        'Save 31% vs monthly',
        'Priority support',
        'Exclusive promotions',
        'Early access to new features',
      ],
      icon: <Sparkles className="h-6 w-6" />,
      popular: true,
    },
  ]

  async function handleSubscribe(plan: 'monthly' | 'yearly') {
    if (!isAuthenticated || !user?.id) {
      navigate(`/register?plan=${plan}`)
      return
    }

    setIsSubmitting(true)

    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID
    if (!keyId || keyId === 'your_razorpay_key_id' || !/^rzp_(test|live)_/.test(keyId)) {
      toast.error('Set a valid VITE_RAZORPAY_KEY_ID in .env (rzp_test_* or rzp_live_*)')
      setIsSubmitting(false)
      return
    }

    const isLoaded = await loadRazorpayScript()
    if (!isLoaded || !window.Razorpay) {
      toast.error('Failed to load Razorpay checkout')
      setIsSubmitting(false)
      return
    }

    const selected = plans.find((item) => item.id === plan)
    const amountInPaise = (selected?.price || 0) * 100
    const currency = (import.meta.env.VITE_RAZORPAY_CURRENCY || 'INR').toUpperCase()

    const razorpay = new window.Razorpay({
      key: keyId,
      amount: amountInPaise,
      currency,
      name: 'Golf Charity Platform',
      description: `${selected?.name || 'Subscription'} Plan`,
      prefill: {
        name: user.name,
        email: user.email,
      },
      notes: {
        userId: user.id,
        plan,
      },
      handler: async () => {
        const { error } = await createSubscription(user.id, plan)
        if (error) {
          toast.error('Payment completed but subscription activation failed')
          setIsSubmitting(false)
          return
        }

        await refreshUser()
        toast.success('Subscription activated successfully')
        setIsSubmitting(false)
        navigate('/dashboard')
      },
      modal: {
        ondismiss: () => {
          setIsSubmitting(false)
        },
      },
      theme: {
        color: '#0f766e',
      },
    })

    razorpay.on('payment.failed', (response) => {
      const message = response.error?.description || 'Payment failed. Please try again.'
      toast.error(message)
      setIsSubmitting(false)
    })

    razorpay.open()
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join the platform, support a charity, and start entering draws.
            Every subscription helps make a difference.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex items-center p-1 bg-muted rounded-lg">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${billingCycle === 'monthly'
                ? 'bg-background shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${billingCycle === 'yearly'
                ? 'bg-background shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              Yearly
              <Badge variant="success" className="text-xs">Save 31%</Badge>
            </button>
          </div>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative card-shadow ${plan.popular ? 'border-primary ring-2 ring-primary/20' : ''
                }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto mb-4">
                  {plan.icon}
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-muted-foreground">/{plan.interval}</span>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full"
                  size="lg"
                  variant={plan.id === billingCycle ? 'default' : 'outline'}
                  disabled={isSubmitting}
                  onClick={() => handleSubscribe(plan.id as 'monthly' | 'yearly')}
                >
                  Subscribe {plan.name}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            All plans include a minimum 10% charity contribution. You can increase this anytime.
          </p>
          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Cancel anytime
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Secure payment
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              24/7 support
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
