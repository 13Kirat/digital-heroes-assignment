import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Trophy, 
  Heart, 
  TrendingUp, 
  Shield, 
  Users, 
  Calendar,
  ArrowRight,
  CheckCircle2,
  GolfBall,
  Target,
  Sparkles
} from 'lucide-react'

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function Home() {
  const steps = [
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: 'Subscribe',
      description: 'Pick a monthly or yearly plan that works for you.',
    },
    {
      icon: <Calendar className="h-8 w-8" />,
      title: 'Enter Scores',
      description: 'Add your last 5 golf rounds in Stableford format.',
    },
    {
      icon: <Trophy className="h-8 w-8" />,
      title: 'Support + Win',
      description: 'Give to charity and enter the monthly draw.',
    },
  ]

  const features = [
    {
      icon: <Heart className="h-6 w-6" />,
      title: 'Charity Impact',
      description: 'Minimum 10% of your subscription goes to your chosen charity.',
    },
    {
      icon: <Trophy className="h-6 w-6" />,
      title: 'Monthly Draws',
      description: 'Match 3, 4, or 5 numbers to win from the prize pool.',
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: 'Verified Winners',
      description: 'Secure verification process ensures fair play.',
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: 'Community',
      description: 'Join thousands of golfers making a difference.',
    },
  ]

  const prizeTiers = [
    { match: '5-number match', percent: '40%', note: 'rollover jackpot', color: 'bg-amber-100 text-amber-700' },
    { match: '4-number match', percent: '35%', note: '', color: 'bg-blue-100 text-blue-700' },
    { match: '3-number match', percent: '25%', note: '', color: 'bg-green-100 text-green-700' },
  ]

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        {/* Content */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
        >
          <div className="text-center max-w-3xl mx-auto">
            <motion.span 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide uppercase mb-6"
            >
              <Sparkles className="h-4 w-4" />
              Subscription Platform
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
            >
              PLAY. GIVE. WIN.
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-xl text-muted-foreground mb-8 leading-relaxed"
            >
              A monthly subscription that turns your golf scores into chances to win—
              while supporting the causes you care about.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button size="lg" asChild className="text-lg px-8 shadow-lg hover:shadow-xl transition-shadow">
                <Link to="/register">Start Subscription</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg px-8">
                <Link to="/subscription">See Plans</Link>
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* How It Works */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-4xl font-bold mb-4">HOW IT WORKS</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to start playing, giving, and winning.
            </p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            {steps.map((step, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="card-shadow border-0 h-full hover:shadow-xl transition-shadow duration-300">
                  <CardContent className="p-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6 transform hover:scale-110 transition-transform">
                      {step.icon}
                    </div>
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <h3 className="font-heading text-xl font-bold">{step.title}</h3>
                    </div>
                    <p className="text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-4xl font-bold mb-4">WHY JOIN?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              More than just a game—make every round count.
            </p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div key={index} variants={fadeInUp} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 text-primary mb-4 transform group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="font-heading text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Prize Pools */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary font-semibold tracking-wide uppercase text-sm">
                Prizes
              </span>
              <h2 className="font-heading text-4xl font-bold mt-2 mb-6">
                PRIZE POOLS
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                A fixed share of every subscription fuels the pools—split across match tiers.
              </p>

              <div className="space-y-4">
                {prizeTiers.map((tier, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-background rounded-xl shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className={`w-12 h-12 rounded-full ${tier.color} flex items-center justify-center font-bold text-lg`}>
                      {index + 3}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{tier.match}</div>
                      {tier.note && (
                        <div className="text-xs text-muted-foreground">{tier.note}</div>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-primary">{tier.percent}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-secondary flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Trophy className="h-32 w-32 text-primary/40" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Charity Impact */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1 relative"
            >
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-rose-100 to-rose-50 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Heart className="h-32 w-32 text-rose-400" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 lg:order-2"
            >
              <span className="text-primary font-semibold tracking-wide uppercase text-sm">
                Giving
              </span>
              <h2 className="font-heading text-4xl font-bold mt-2 mb-6">
                CHARITY IMPACT
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Choose a cause during signup. A minimum of 10% of your subscription 
                goes to charity—and you can increase it anytime.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  'Select from verified charitable organizations',
                  'Track your total contributions over time',
                  'Make independent donations anytime',
                  'See the real impact of your giving',
                ].map((item, index) => (
                  <motion.li 
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
              <Button asChild>
                <Link to="/charities" className="flex items-center gap-2">
                  Explore Charities
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-4 gap-8"
          >
            {[
              { value: '10K+', label: 'Active Players', icon: <Users className="h-6 w-6" /> },
              { value: '$500K+', label: 'Prizes Awarded', icon: <Trophy className="h-6 w-6" /> },
              { value: '$200K+', label: 'Charity Donated', icon: <Heart className="h-6 w-6" /> },
              { value: '50+', label: 'Partner Charities', icon: <Target className="h-6 w-6" /> },
            ].map((stat, index) => (
              <motion.div key={index} variants={fadeInUp} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 text-primary mb-4">
                  {stat.icon}
                </div>
                <p className="text-4xl font-bold mb-1">{stat.value}</p>
                <p className="text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
        </div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="font-heading text-4xl font-bold mb-4">
            READY TO PLAY?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Join thousands of golfers who are making every round count.
          </p>
          <Button size="lg" variant="secondary" asChild className="text-lg px-8 shadow-lg">
            <Link to="/register">Start Your Subscription</Link>
          </Button>
        </motion.div>
      </section>
    </div>
  )
}
