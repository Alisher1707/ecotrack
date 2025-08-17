"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Users, Share2, TrendingUp, Globe, Loader2 } from "lucide-react"
import Link from "next/link"
import { SocialFeed } from "@/components/social/social-feed"
import { ShareButton } from "@/components/social/share-button"
import { useAuth } from "@/components/auth/auth-provider"

interface GlobalStats {
  activeUsers: number
  carbonSaved: number
  missionsCompleted: number
  countries: number
}

export default function CommunityPage() {
  const { user } = useAuth()
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadGlobalStats()
    }
  }, [user])

  const loadGlobalStats = async () => {
    if (!user) return

    setLoading(true)
    try {
      // For now, we'll use mock data since we don't have a specific global stats endpoint
      // In a real implementation, you'd call something like apiClient.getGlobalStats()
      setGlobalStats({
        activeUsers: 12847,
        carbonSaved: 2156,
        missionsCompleted: 45923,
        countries: 89,
      })
    } catch (error) {
      console.error("Failed to load global stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const inviteText = `🌱 Join me on EcoTrack - the platform that's making environmental action fun and rewarding!

Track your carbon footprint, complete eco-challenges, and compete with friends to make a real difference for our planet.

Together, we can create a more sustainable future! 💚`

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle className="font-heading">Login Required</CardTitle>
            <CardDescription>Please log in to access the community</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Go to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Users className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-heading font-bold">Community</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="feed" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="feed" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Activity Feed
                </TabsTrigger>
                <TabsTrigger value="global" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Global Impact
                </TabsTrigger>
              </TabsList>

              <TabsContent value="feed">
                <SocialFeed />
              </TabsContent>

              <TabsContent value="global">
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-heading">Global Impact Stats</CardTitle>
                      <CardDescription>See the collective impact of our community</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {loading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : globalStats ? (
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-4 bg-primary/5 rounded-lg">
                            <div className="text-2xl font-heading font-bold text-primary">
                              {globalStats.activeUsers.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Active Users</div>
                          </div>
                          <div className="text-center p-4 bg-accent/5 rounded-lg">
                            <div className="text-2xl font-heading font-bold text-accent">
                              {globalStats.carbonSaved.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Tons CO₂ Saved</div>
                          </div>
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-heading font-bold text-green-600">
                              {globalStats.missionsCompleted.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Missions Completed</div>
                          </div>
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-heading font-bold text-blue-600">{globalStats.countries}</div>
                            <div className="text-sm text-muted-foreground">Countries</div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-center text-muted-foreground">Failed to load global stats</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-heading text-lg">This Week's Highlights</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm">Most Popular Mission</span>
                        <span className="font-medium">Meatless Monday</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm">Top Carbon Saver</span>
                        <span className="font-medium">Alex Green (156kg)</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm">Longest Streak</span>
                        <span className="font-medium">Sarah Eco (45 days)</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-primary" />
                  Invite Friends
                </CardTitle>
                <CardDescription>Spread the word and grow our eco-community</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Invite your friends to join EcoTrack and make environmental action a team effort!
                  </p>
                  <ShareButton
                    title="Join EcoTrack - Environmental Action Platform"
                    text={inviteText}
                    hashtags={["EcoTrack", "ClimateAction", "Sustainability", "JoinUs"]}
                    variant="default"
                    size="sm"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Community Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Be respectful and supportive of others' environmental journeys</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Share authentic achievements and progress</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Encourage others and celebrate their successes</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Share tips and advice to help the community grow</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Weekly Challenge</CardTitle>
                <CardDescription>Community-wide mission</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <h4 className="font-medium">Plastic-Free Week</h4>
                  <p className="text-sm text-muted-foreground">
                    Join 2,847 community members in avoiding single-use plastics this week!
                  </p>
                  <div className="text-xs text-muted-foreground">3 days remaining</div>
                  <Link href="/missions">
                    <Button size="sm" className="w-full">
                      Join Challenge
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
