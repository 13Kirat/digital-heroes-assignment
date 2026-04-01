import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Trophy, Calendar, TrendingUp, Users, DollarSign } from 'lucide-react'
import { getDraws, getDrawResults } from '@/services/supabase'
import type { Draw, Winner } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function Draws() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [selectedDraw, setSelectedDraw] = useState<Draw | null>(null)
  const [drawResults, setDrawResults] = useState<Winner[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDraws()
  }, [])

  async function loadDraws() {
    setIsLoading(true)
    const data = await getDraws()
    setDraws(data)
    if (data.length > 0) {
      setSelectedDraw(data[0])
      await loadDrawResults(data[0].id)
    }
    setIsLoading(false)
  }

  async function loadDrawResults(drawId: string) {
    const results = await getDrawResults(drawId)
    setDrawResults(results)
  }

  const handleDrawSelect = async (draw: Draw) => {
    setSelectedDraw(draw)
    await loadDrawResults(draw.id)
  }

  const upcomingDraws = draws.filter(d => d.status === 'scheduled')
  const completedDraws = draws.filter(d => d.status === 'completed' || d.status === 'published')

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl font-bold mb-4">Monthly Draws</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Every month, we run a secure draw. Match 3, 4, or 5 numbers to win. 
            If no one hits the top match, the jackpot rolls forward.
          </p>
        </div>

        {/* How It Works */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold mb-2">3-Number Match</h3>
              <p className="text-sm text-muted-foreground">25% of prize pool</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-bold text-primary">4</span>
              </div>
              <h3 className="font-semibold mb-2">4-Number Match</h3>
              <p className="text-sm text-muted-foreground">35% of prize pool</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-bold text-primary">5</span>
              </div>
              <h3 className="font-semibold mb-2">5-Number Match</h3>
              <p className="text-sm text-muted-foreground">40% + rollover jackpot</p>
            </CardContent>
          </Card>
        </div>

        {/* Draws Tabs */}
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            <div className="grid md:grid-cols-2 gap-6">
              {upcomingDraws.length === 0 ? (
                <Card className="md:col-span-2">
                  <CardContent className="p-12 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No upcoming draws scheduled</p>
                  </CardContent>
                </Card>
              ) : (
                upcomingDraws.map((draw) => (
                  <Card key={draw.id} className="card-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          Upcoming Draw
                        </CardTitle>
                        <Badge>Scheduled</Badge>
                      </div>
                      <CardDescription>
                        Draw Date: {formatDate(draw.draw_date)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                          <span className="text-muted-foreground">Current Pool</span>
                          <span className="text-2xl font-bold">{formatCurrency(draw.total_pool)}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                          <span className="text-muted-foreground">Jackpot Rollover</span>
                          <span className="text-2xl font-bold">{formatCurrency(draw.jackpot_rollover)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Make sure your scores are entered before the draw date to participate.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="results">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Draws List */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Past Draws</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {completedDraws.map((draw) => (
                      <button
                        key={draw.id}
                        onClick={() => handleDrawSelect(draw)}
                        className={`w-full text-left p-4 rounded-lg transition-colors ${
                          selectedDraw?.id === draw.id 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                      >
                        <p className="font-medium">{formatDate(draw.draw_date)}</p>
                        <p className={`text-sm ${selectedDraw?.id === draw.id ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                          {draw.numbers?.join(', ') || 'Numbers pending'}
                        </p>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Draw Details */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Draw Results</span>
                    {selectedDraw && (
                      <Badge variant={selectedDraw.status === 'published' ? 'success' : 'default'}>
                        {selectedDraw.status}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedDraw ? (
                    <div className="space-y-6">
                      {/* Winning Numbers */}
                      {selectedDraw.numbers && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-3">Winning Numbers</p>
                          <div className="flex gap-3">
                            {selectedDraw.numbers.map((num, idx) => (
                              <div
                                key={idx}
                                className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg"
                              >
                                {num}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Prize Distribution */}
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="p-4 bg-muted rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">Total Pool</p>
                          <p className="text-xl font-bold">{formatCurrency(selectedDraw.total_pool)}</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">Winners</p>
                          <p className="text-xl font-bold">{drawResults.length}</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">Rollover</p>
                          <p className="text-xl font-bold">{formatCurrency(selectedDraw.jackpot_rollover)}</p>
                        </div>
                      </div>

                      {/* Winners List */}
                      {drawResults.length > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-3">Winners</p>
                          <div className="space-y-2">
                            {drawResults.map((winner) => (
                              <div
                                key={winner.id}
                                className="flex items-center justify-between p-3 bg-muted rounded-lg"
                              >
                                <div>
                                  <p className="font-medium">{winner.user?.name || 'Anonymous'}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {winner.match_count}-Number Match
                                  </p>
                                </div>
                                <p className="font-bold">{formatCurrency(winner.prize_amount)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-12">
                      Select a draw to view results
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
