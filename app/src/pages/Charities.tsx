import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Search, Heart, ExternalLink, DollarSign } from 'lucide-react'
import { getCharities } from '@/services/supabase'
import type { Charity } from '@/types'
import { formatCurrency } from '@/lib/utils'

export default function Charities() {
  const [charities, setCharities] = useState<Charity[]>([])
  const [filteredCharities, setFilteredCharities] = useState<Charity[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadCharities()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const filtered = charities.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredCharities(filtered)
    } else {
      setFilteredCharities(charities)
    }
  }, [searchQuery, charities])

  async function loadCharities() {
    setIsLoading(true)
    const data = await getCharities()
    setCharities(data)
    setFilteredCharities(data)
    setIsLoading(false)
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl font-bold mb-4">Our Charities</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Support causes that matter. Choose a charity during signup and 
            a portion of your subscription goes directly to making a difference.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search charities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-3xl font-bold">{charities.length}</p>
              <p className="text-muted-foreground">Partner Charities</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-3xl font-bold">
                {formatCurrency(charities.reduce((sum, c) => sum + c.total_received, 0))}
              </p>
              <p className="text-muted-foreground">Total Donated</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <ExternalLink className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-3xl font-bold">100%</p>
              <p className="text-muted-foreground">Goes to Charity</p>
            </CardContent>
          </Card>
        </div>

        {/* Charities Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading charities...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCharities.map((charity) => (
              <Card key={charity.id} className="card-shadow hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Heart className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle>{charity.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {charity.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Received</p>
                      <p className="text-xl font-bold">{formatCurrency(charity.total_received)}</p>
                    </div>
                    {charity.website_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={charity.website_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Visit
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && filteredCharities.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No charities found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
