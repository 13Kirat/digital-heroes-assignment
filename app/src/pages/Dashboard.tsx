import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Trophy,
  Heart,
  Calendar,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  Sparkles,
  Target,
  Gift,
  User
} from 'lucide-react'
import { toast } from 'sonner'
import {
  getUserScores,
  addScore,
  deleteScore,
  getUserWinnings,
  getCharityById,
  getCurrentDraw,
  uploadWinnerProof,
} from '@/services/supabase'
import type { Score, Winner, Charity, Draw } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function Dashboard() {
  const { user } = useAuth()
  const [scores, setScores] = useState<Score[]>([])
  const [winnings, setWinnings] = useState<Winner[]>([])
  const [charity, setCharity] = useState<Charity | null>(null)
  const [currentDraw, setCurrentDraw] = useState<Draw | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [newScore, setNewScore] = useState('')
  const [newDate, setNewDate] = useState('')
  const [isAddingScore, setIsAddingScore] = useState(false)
  const [uploadingWinnerId, setUploadingWinnerId] = useState<string | null>(null)

  useEffect(() => {
    loadDashboardData()
  }, [user])

  async function loadDashboardData() {
    if (!user?.id) return

    setIsLoading(true)
    const [scoresData, winningsData, charityData, drawData] = await Promise.all([
      getUserScores(user.id),
      getUserWinnings(user.id),
      user.charity_id ? getCharityById(user.charity_id) : Promise.resolve(null),
      getCurrentDraw()
    ])

    setScores(scoresData)
    setWinnings(winningsData)
    setCharity(charityData)
    setCurrentDraw(drawData)
    setIsLoading(false)
  }

  async function handleAddScore(e: React.FormEvent) {
    e.preventDefault()
    if (!user?.id || !newScore || !newDate) return

    const scoreValue = parseInt(newScore)
    if (scoreValue < 1 || scoreValue > 45) {
      toast.error('Score must be between 1 and 45')
      return
    }

    setIsAddingScore(true)
    const { error } = await addScore(user.id, scoreValue, newDate)

    if (error) {
      toast.error('Failed to add score')
    } else {
      toast.success('Score added successfully')
      setNewScore('')
      setNewDate('')
      await loadDashboardData()
    }
    setIsAddingScore(false)
  }

  async function handleDeleteScore(scoreId: string) {
    const { error } = await deleteScore(scoreId)
    if (error) {
      toast.error('Failed to delete score')
    } else {
      toast.success('Score deleted')
      await loadDashboardData()
    }
  }

  async function handleProofUpload(winnerId: string, file: File | null) {
    if (!file) return

    setUploadingWinnerId(winnerId)
    const { error } = await uploadWinnerProof(winnerId, file)
    if (error) {
      toast.error('Failed to upload proof')
    } else {
      toast.success('Proof uploaded successfully')
      await loadDashboardData()
    }
    setUploadingWinnerId(null)
  }

  const totalWinnings = winnings.reduce((sum, w) => sum + (w.status === 'paid' ? w.prize_amount : 0), 0)
  const pendingWinnings = winnings.reduce((sum, w) => sum + (w.status === 'verified' ? w.prize_amount : 0), 0)
  const scoreProgress = (scores.length / 5) * 100

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="font-heading text-3xl font-bold">Welcome back, {user?.name}</h1>
              <p className="text-muted-foreground">Here's what's happening with your account</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {[
            {
              icon: CheckCircle2,
              label: 'Subscription',
              value: user?.subscription_status || 'inactive',
              color: user?.subscription_status === 'active' ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100'
            },
            {
              icon: DollarSign,
              label: 'Total Winnings',
              value: formatCurrency(totalWinnings),
              color: 'text-green-600 bg-green-100'
            },
            {
              icon: Clock,
              label: 'Pending',
              value: formatCurrency(pendingWinnings),
              color: 'text-yellow-600 bg-yellow-100'
            },
            {
              icon: Heart,
              label: 'Charity',
              value: `${user?.charity_contribution_percent || 10}%`,
              color: 'text-rose-600 bg-rose-100'
            },
          ].map((stat, index) => (
            <motion.div key={index} variants={fadeInUp}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">{stat.label}</p>
                      <p className="text-lg font-bold capitalize">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Content */}
        <Tabs defaultValue="scores" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
            <TabsTrigger value="scores" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Scores</span>
            </TabsTrigger>
            <TabsTrigger value="draws" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Draws</span>
            </TabsTrigger>
            <TabsTrigger value="charity" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Charity</span>
            </TabsTrigger>
            <TabsTrigger value="winnings" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Winnings</span>
            </TabsTrigger>
          </TabsList>

          {/* Scores Tab */}
          <TabsContent value="scores">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Your Scores
                    </CardTitle>
                    <CardDescription>Enter your last 5 golf scores (Stableford format)</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Progress</p>
                    <p className="text-2xl font-bold">{scores.length}/5</p>
                  </div>
                </div>
                <Progress value={scoreProgress} className="h-2" />
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add Score Form */}
                <form onSubmit={handleAddScore} className="flex flex-col sm:flex-row gap-4 items-end">
                  <div className="flex-1 w-full space-y-2">
                    <Label htmlFor="score">Score (1-45)</Label>
                    <Input
                      id="score"
                      type="number"
                      min="1"
                      max="45"
                      value={newScore}
                      onChange={(e) => setNewScore(e.target.value)}
                      placeholder="Enter score"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                    />
                  </div>
                  <Button type="submit" disabled={isAddingScore || scores.length >= 5} className="w-full sm:w-auto">
                    {isAddingScore ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add
                      </>
                    )}
                  </Button>
                </form>

                {scores.length >= 5 && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-800">
                    <AlertCircle className="h-4 w-4" />
                    <p className="text-sm">Maximum 5 scores reached. Adding a new score will remove the oldest.</p>
                  </div>
                )}

                {/* Scores List */}
                <AnimatePresence mode="popLayout">
                  <div className="space-y-3">
                    {scores.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                      >
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                          <Target className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground">No scores entered yet. Add your first score above!</p>
                      </motion.div>
                    ) : (
                      scores.map((score, index) => (
                        <motion.div
                          key={score.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-4 bg-muted rounded-lg group hover:bg-muted/80 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center font-bold text-primary-foreground text-lg">
                              {score.score}
                            </div>
                            <div>
                              <p className="font-medium">Stableford Score</p>
                              <p className="text-sm text-muted-foreground">
                                {formatDate(score.date)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteScore(score.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </motion.div>
                      ))
                    )}
                  </div>
                </AnimatePresence>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Draws Tab */}
          <TabsContent value="draws">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Draws
                </CardTitle>
                <CardDescription>Stay updated on the next draw</CardDescription>
              </CardHeader>
              <CardContent>
                {currentDraw ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl border border-primary/20"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Next Draw</p>
                        <p className="text-3xl font-bold">{formatDate(currentDraw.draw_date)}</p>
                      </div>
                      <Badge variant="outline" className="text-base px-4 py-1">
                        <Clock className="h-4 w-4 mr-2" />
                        Scheduled
                      </Badge>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 mb-6">
                      <div className="p-4 bg-background rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Current Pool</p>
                        <p className="text-2xl font-bold text-primary">{formatCurrency(currentDraw.total_pool)}</p>
                      </div>
                      <div className="p-4 bg-background rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Jackpot Rollover</p>
                        <p className="text-2xl font-bold text-amber-600">{formatCurrency(currentDraw.jackpot_rollover)}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-background/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <Sparkles className="h-4 w-4 inline mr-1" />
                        Make sure your scores are entered before the draw date to participate.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Calendar className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No upcoming draws scheduled.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Charity Tab */}
          <TabsContent value="charity">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Your Charity
                </CardTitle>
                <CardDescription>See the impact of your contributions</CardDescription>
              </CardHeader>
              <CardContent>
                {charity ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-rose-50 to-rose-100/50 rounded-xl">
                      <div className="w-16 h-16 rounded-xl bg-rose-500 flex items-center justify-center flex-shrink-0">
                        <Heart className="h-8 w-8 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{charity.name}</h3>
                        <p className="text-muted-foreground mt-1">{charity.description}</p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="p-6 bg-muted rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <Gift className="h-5 w-5 text-primary" />
                          <p className="text-sm text-muted-foreground">Your Contribution</p>
                        </div>
                        <p className="text-3xl font-bold">{user?.charity_contribution_percent}%</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          of your subscription
                        </p>
                      </div>
                      <div className="p-6 bg-muted rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          <p className="text-sm text-muted-foreground">Total Received</p>
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(charity.total_received)}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          from all supporters
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Heart className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No charity selected. Choose one in your settings.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Winnings Tab */}
          <TabsContent value="winnings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Your Winnings
                </CardTitle>
                <CardDescription>Track your prizes and payments</CardDescription>
              </CardHeader>
              <CardContent>
                {winnings.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Trophy className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No winnings yet. Keep playing and good luck!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {winnings.map((win, index) => (
                      <motion.div
                        key={win.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${win.match_count === 5 ? 'bg-amber-100 text-amber-600' :
                              win.match_count === 4 ? 'bg-blue-100 text-blue-600' :
                                'bg-green-100 text-green-600'
                            }`}>
                            <Trophy className="h-6 w-6" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {win.match_count}-Number Match
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Draw: {win.draw ? formatDate(win.draw.draw_date) : 'Unknown'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold">{formatCurrency(win.prize_amount)}</p>
                          <Badge
                            variant={win.status === 'paid' ? 'success' : win.status === 'verified' ? 'warning' : 'default'}
                            className="mt-1"
                          >
                            {win.status}
                          </Badge>
                          {(win.status === 'pending' || win.status === 'rejected') && (
                            <div className="mt-2">
                              <input
                                id={`proof-upload-${win.id}`}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleProofUpload(win.id, e.target.files?.[0] || null)}
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={uploadingWinnerId === win.id}
                                asChild
                              >
                                <label htmlFor={`proof-upload-${win.id}`}>
                                  {uploadingWinnerId === win.id ? 'Uploading...' : 'Upload Proof'}
                                </label>
                              </Button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
