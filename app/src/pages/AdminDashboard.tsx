import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  Users, 
  Trophy, 
  Heart, 
  TrendingUp, 
  CheckCircle2, 
  XCircle,
  Loader2,
  Plus,
  Trash2,
  Play,
  Eye,
  Settings,
  BarChart3,
  Calendar,
  DollarSign,
  Search,
  Filter,
  RefreshCw,
  Check,
  X
} from 'lucide-react'
import { toast } from 'sonner'
import { 
  getAllUsers, 
  getPendingVerifications, 
  getDashboardStats,
  verifyWinner,
  markPayoutCompleted,
  getCharities,
  createCharity,
  updateCharity,
  deleteCharity,
  getDraws,
  createDraw,
  runDrawSimulation,
  publishDrawResults
} from '@/services/supabase'
import type { User, Winner, Charity, Draw } from '@/types'
import { formatCurrency, formatDate, generateDrawNumbers } from '@/lib/utils'

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([])
  const [pendingVerifications, setPendingVerifications] = useState<Winner[]>([])
  const [charities, setCharities] = useState<Charity[]>([])
  const [draws, setDraws] = useState<Draw[]>([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSubscribers: 0,
    totalPrizePool: 0,
    totalCharityContributions: 0,
    activeDraws: 0,
    pendingVerifications: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [selectedWinner, setSelectedWinner] = useState<Winner | null>(null)
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false)
  const [newCharityOpen, setNewCharityOpen] = useState(false)
  const [newDrawOpen, setNewDrawOpen] = useState(false)
  const [simulationOpen, setSimulationOpen] = useState(false)
  const [selectedDraw, setSelectedDraw] = useState<Draw | null>(null)
  const [simulatedNumbers, setSimulatedNumbers] = useState<number[]>([])
  const [isSimulating, setIsSimulating] = useState(false)
  
  // Form states
  const [newCharity, setNewCharity] = useState({ name: '', description: '', website_url: '' })
  const [newDraw, setNewDraw] = useState({ draw_date: '', draw_type: 'random', total_pool: 5000 })
  const [userSearch, setUserSearch] = useState('')

  useEffect(() => {
    loadAdminData()
  }, [])

  async function loadAdminData() {
    setIsLoading(true)
    const [usersData, verificationsData, statsData, charitiesData, drawsData] = await Promise.all([
      getAllUsers(),
      getPendingVerifications(),
      getDashboardStats(),
      getCharities(),
      getDraws()
    ])

    setUsers(usersData)
    setPendingVerifications(verificationsData)
    setStats(statsData)
    setCharities(charitiesData)
    setDraws(drawsData)
    setIsLoading(false)
  }

  async function handleVerifyWinner(approved: boolean) {
    if (!selectedWinner) return

    const { error } = await verifyWinner(selectedWinner.id, approved)
    if (error) {
      toast.error('Failed to update verification')
    } else {
      toast.success(approved ? 'Winner verified' : 'Winner rejected')
      await loadAdminData()
    }
    setVerifyDialogOpen(false)
    setSelectedWinner(null)
  }

  async function handleMarkPaid(winnerId: string) {
    const { error } = await markPayoutCompleted(winnerId)
    if (error) {
      toast.error('Failed to mark payout')
    } else {
      toast.success('Payout marked as completed')
      await loadAdminData()
    }
  }

  async function handleCreateCharity(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await createCharity({
      ...newCharity,
      is_active: true,
      total_received: 0
    })
    if (error) {
      toast.error('Failed to create charity')
    } else {
      toast.success('Charity created successfully')
      setNewCharity({ name: '', description: '', website_url: '' })
      setNewCharityOpen(false)
      await loadAdminData()
    }
  }

  async function handleCreateDraw(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await createDraw({
      draw_date: newDraw.draw_date,
      draw_type: newDraw.draw_type as 'random' | 'algorithmic',
      total_pool: newDraw.total_pool,
      status: 'scheduled'
    })
    if (error) {
      toast.error('Failed to create draw')
    } else {
      toast.success('Draw created successfully')
      setNewDraw({ draw_date: '', draw_type: 'random', total_pool: 5000 })
      setNewDrawOpen(false)
      await loadAdminData()
    }
  }

  async function handleDeleteCharity(charityId: string) {
    if (!confirm('Are you sure you want to delete this charity?')) return
    
    const { error } = await deleteCharity(charityId)
    if (error) {
      toast.error('Failed to delete charity')
    } else {
      toast.success('Charity deleted')
      await loadAdminData()
    }
  }

  async function runSimulation() {
    if (!selectedDraw) return
    
    setIsSimulating(true)
    setSimulatedNumbers([])
    
    // Animate number generation
    const numbers = generateDrawNumbers()
    for (let i = 0; i < numbers.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 500))
      setSimulatedNumbers(prev => [...prev, numbers[i]])
    }
    
    setIsSimulating(false)
    toast.success('Simulation complete!')
  }

  async function publishResults() {
    if (!selectedDraw || simulatedNumbers.length !== 5) return
    
    const { error } = await publishDrawResults(selectedDraw.id, simulatedNumbers)
    if (error) {
      toast.error('Failed to publish results')
    } else {
      toast.success('Results published successfully!')
      setSimulationOpen(false)
      setSimulatedNumbers([])
      await loadAdminData()
    }
  }

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
          <h1 className="font-heading text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, draws, charities, and verifications</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8"
        >
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-100 text-blue-600' },
            { label: 'Subscribers', value: stats.totalSubscribers, icon: CheckCircle2, color: 'bg-green-100 text-green-600' },
            { label: 'Prize Pool', value: formatCurrency(stats.totalPrizePool), icon: DollarSign, color: 'bg-amber-100 text-amber-600' },
            { label: 'Charity Total', value: formatCurrency(stats.totalCharityContributions), icon: Heart, color: 'bg-rose-100 text-rose-600' },
            { label: 'Active Draws', value: stats.activeDraws, icon: Calendar, color: 'bg-purple-100 text-purple-600' },
            { label: 'Pending', value: stats.pendingVerifications, icon: Trophy, color: 'bg-orange-100 text-orange-600' },
          ].map((stat, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger value="verifications" className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Verifications</span>
            </TabsTrigger>
            <TabsTrigger value="charities" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Charities</span>
            </TabsTrigger>
            <TabsTrigger value="draws" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Draws</span>
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    All Users
                  </CardTitle>
                  <CardDescription>Manage user accounts and subscriptions</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Role</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant={user.subscription_status === 'active' ? 'success' : 'secondary'}>
                              {user.subscription_status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.subscription_plan ? (
                              <Badge variant="outline">{user.subscription_plan}</Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.role === 'admin' ? 'destructive' : 'default'}>
                              {user.role}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Verifications Tab */}
          <TabsContent value="verifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Pending Verifications
                </CardTitle>
                <CardDescription>Review and verify winner claims</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingVerifications.length === 0 ? (
                    <div className="text-center py-12">
                      <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <p className="text-muted-foreground">No pending verifications</p>
                    </div>
                  ) : (
                    pendingVerifications.map((winner) => (
                      <motion.div 
                        key={winner.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Trophy className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{winner.user?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {winner.match_count}-Number Match • {formatCurrency(winner.prize_amount)}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedWinner(winner)
                            setVerifyDialogOpen(true)
                          }}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Review
                        </Button>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Charities Tab */}
          <TabsContent value="charities">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    Charities
                  </CardTitle>
                  <CardDescription>Manage partner organizations</CardDescription>
                </div>
                <Button onClick={() => setNewCharityOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Charity
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {charities.map((charity) => (
                    <motion.div 
                      key={charity.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center justify-between p-4 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center">
                          <Heart className="h-6 w-6 text-rose-600" />
                        </div>
                        <div>
                          <p className="font-medium">{charity.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Total received: {formatCurrency(charity.total_received)}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteCharity(charity.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Draws Tab */}
          <TabsContent value="draws">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Draws
                  </CardTitle>
                  <CardDescription>Manage monthly draws and results</CardDescription>
                </div>
                <Button onClick={() => setNewDrawOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Draw
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {draws.map((draw) => (
                    <motion.div 
                      key={draw.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                          <Calendar className="h-6 w-6 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium">Draw #{draw.id.slice(0, 8)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(draw.draw_date)} • {draw.draw_type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(draw.total_pool)}</p>
                          <Badge variant={draw.status === 'published' ? 'success' : 'default'}>
                            {draw.status}
                          </Badge>
                        </div>
                        {draw.status === 'scheduled' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedDraw(draw)
                              setSimulationOpen(true)
                            }}
                          >
                            <Play className="h-4 w-4 mr-2" />
                            Run
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Verify Dialog */}
        <Dialog open={verifyDialogOpen} onOpenChange={setVerifyDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Verify Winner</DialogTitle>
              <DialogDescription>
                Review the winner's proof and approve or reject the claim.
              </DialogDescription>
            </DialogHeader>
            {selectedWinner && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Winner</p>
                    <p className="font-medium">{selectedWinner.user?.name}</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Match</p>
                    <p className="font-medium">{selectedWinner.match_count}-Number Match</p>
                  </div>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Prize Amount</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(selectedWinner.prize_amount)}</p>
                </div>
                {selectedWinner.proof_url && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Proof</p>
                    <img 
                      src={selectedWinner.proof_url} 
                      alt="Winner proof" 
                      className="max-w-full rounded-lg border"
                    />
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="gap-2">
              <Button variant="destructive" onClick={() => handleVerifyWinner(false)}>
                <X className="h-4 w-4 mr-2" />
                Reject
              </Button>
              <Button onClick={() => handleVerifyWinner(true)}>
                <Check className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* New Charity Dialog */}
        <Dialog open={newCharityOpen} onOpenChange={setNewCharityOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Charity</DialogTitle>
              <DialogDescription>Create a new charity for users to support</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateCharity} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={newCharity.name}
                  onChange={(e) => setNewCharity({ ...newCharity, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newCharity.description}
                  onChange={(e) => setNewCharity({ ...newCharity, description: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input
                  id="website"
                  type="url"
                  value={newCharity.website_url}
                  onChange={(e) => setNewCharity({ ...newCharity, website_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <DialogFooter>
                <Button type="submit">Create Charity</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* New Draw Dialog */}
        <Dialog open={newDrawOpen} onOpenChange={setNewDrawOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Draw</DialogTitle>
              <DialogDescription>Schedule a new monthly draw</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateDraw} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="draw_date">Draw Date</Label>
                <Input
                  id="draw_date"
                  type="date"
                  value={newDraw.draw_date}
                  onChange={(e) => setNewDraw({ ...newDraw, draw_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="draw_type">Draw Type</Label>
                <Select 
                  value={newDraw.draw_type} 
                  onValueChange={(value) => setNewDraw({ ...newDraw, draw_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="random">Random</SelectItem>
                    <SelectItem value="algorithmic">Algorithmic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="total_pool">Initial Prize Pool ($)</Label>
                <Input
                  id="total_pool"
                  type="number"
                  value={newDraw.total_pool}
                  onChange={(e) => setNewDraw({ ...newDraw, total_pool: parseInt(e.target.value) })}
                  required
                />
              </div>
              <DialogFooter>
                <Button type="submit">Create Draw</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Simulation Dialog */}
        <Dialog open={simulationOpen} onOpenChange={setSimulationOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Draw Simulation</DialogTitle>
              <DialogDescription>Run simulation before publishing results</DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="flex justify-center gap-3">
                {simulatedNumbers.length === 0 ? (
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-2xl font-bold text-muted-foreground">
                        ?
                      </div>
                    ))}
                  </div>
                ) : (
                  <AnimatePresence>
                    {simulatedNumbers.map((num, index) => (
                      <motion.div
                        key={index}
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-2xl font-bold text-primary-foreground"
                      >
                        {num}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
              
              <div className="flex justify-center gap-3">
                <Button 
                  onClick={runSimulation} 
                  disabled={isSimulating}
                  variant="outline"
                >
                  {isSimulating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Run Simulation
                    </>
                  )}
                </Button>
                <Button 
                  onClick={publishResults}
                  disabled={simulatedNumbers.length !== 5}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Publish Results
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
