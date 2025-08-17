"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Target, Trophy, Clock, Star, Loader2 } from "lucide-react"
import Link from "next/link"
import { MissionCard } from "@/components/missions/mission-card"
import { MissionProgress } from "@/components/missions/mission-progress"
import { useAuth } from "@/components/auth/auth-provider"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

export interface Mission {
  id: string
  title: string
  description: string
  category: "transport" | "food" | "energy" | "waste" | "lifestyle"
  difficulty: "easy" | "medium" | "hard"
  points: number
  duration: string
  impact: string
  requirements: string[]
  progress?: number
  status: "available" | "active" | "completed"
  completedAt?: Date
}

export default function MissionsPage() {
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      loadMissions()
    }
  }, [user, selectedCategory])

  const loadMissions = async () => {
    if (!user) return

    setLoading(true)
    try {
      const category = selectedCategory === "all" ? undefined : selectedCategory
      const response = await apiClient.getMissions(category)

      if (response.success && response.data) {
        setMissions(response.data)
      } else {
        throw new Error(response.error || "Failed to load missions")
      }
    } catch (error) {
      toast({
        title: "Load Failed",
        description: error instanceof Error ? error.message : "Failed to load missions",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const activeMissions = missions.filter((m) => m.status === "active")
  const completedMissions = missions.filter((m) => m.status === "completed")
  const availableMissions = missions.filter((m) => m.status === "available")

  const totalPoints = completedMissions.reduce((sum, mission) => sum + mission.points, 0)
  const activePoints = activeMissions.reduce((sum, mission) => sum + mission.points, 0)

  const filteredMissions = missions

  const handleMissionAction = async (missionId: string, action: "start" | "complete" | "abandon") => {
    if (!user) return

    setActionLoading(missionId)
    try {
      let response

      switch (action) {
        case "start":
          response = await apiClient.startMission(missionId)
          if (response.success) {
            toast({
              title: "Mission Started",
              description: "Good luck with your eco-challenge!",
            })
          }
          break

        case "complete":
          response = await apiClient.updateMissionProgress(missionId, 100)
          if (response.success) {
            toast({
              title: "Mission Completed!",
              description: `You earned ${missions.find((m) => m.id === missionId)?.points || 0} points!`,
            })
            // Refresh user data to update points
            await refreshUser()
          }
          break

        case "abandon":
          // For now, we'll handle this client-side since there's no specific abandon endpoint
          setMissions((prev) =>
            prev.map((mission) =>
              mission.id === missionId ? { ...mission, status: "available" as const, progress: undefined } : mission,
            ),
          )
          toast({
            title: "Mission Abandoned",
            description: "You can restart this mission anytime.",
          })
          return
      }

      if (response && response.success) {
        // Reload missions to get updated data
        await loadMissions()
      } else {
        throw new Error(response?.error || `Failed to ${action} mission`)
      }
    } catch (error) {
      toast({
        title: "Action Failed",
        description: error instanceof Error ? error.message : `Failed to ${action} mission`,
        variant: "destructive",
      })
    } finally {
      setActionLoading(null)
    }
  }

  const updateMissionProgress = async (missionId: string, progress: number) => {
    if (!user) return

    try {
      const response = await apiClient.updateMissionProgress(missionId, progress)
      if (response.success) {
        // Update local state
        setMissions((prev) => prev.map((mission) => (mission.id === missionId ? { ...mission, progress } : mission)))

        if (progress >= 100) {
          toast({
            title: "Mission Completed!",
            description: `You earned ${missions.find((m) => m.id === missionId)?.points || 0} points!`,
          })
          await refreshUser()
        }
      }
    } catch (error) {
      console.error("Failed to update mission progress:", error)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Target className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle className="font-heading">Login Required</CardTitle>
            <CardDescription>Please log in to access eco missions</CardDescription>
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
                <Target className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-heading font-bold">Eco Missions</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Star className="h-3 w-3" />
                {user.points} points
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading missions...</span>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    Completed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-heading font-bold text-primary">{completedMissions.length}</div>
                  <p className="text-sm text-muted-foreground">missions completed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5 text-accent" />
                    Active
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-heading font-bold text-accent">{activeMissions.length}</div>
                  <p className="text-sm text-muted-foreground">missions in progress</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    <Star className="h-5 w-5 text-primary" />
                    Points Earned
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-heading font-bold text-primary">{totalPoints}</div>
                  <p className="text-sm text-muted-foreground">from completed missions</p>
                </CardContent>
              </Card>
            </div>

            {/* Active Missions Progress */}
            {activeMissions.length > 0 && (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="font-heading">Active Missions</CardTitle>
                  <CardDescription>Track your progress on ongoing challenges</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeMissions.map((mission) => (
                    <MissionProgress
                      key={mission.id}
                      mission={mission}
                      onComplete={() => handleMissionAction(mission.id, "complete")}
                      onAbandon={() => handleMissionAction(mission.id, "abandon")}
                      onProgressUpdate={(progress) => updateMissionProgress(mission.id, progress)}
                      loading={actionLoading === mission.id}
                    />
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Mission Categories */}
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-6">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="transport">Transport</TabsTrigger>
                <TabsTrigger value="food">Food</TabsTrigger>
                <TabsTrigger value="energy">Energy</TabsTrigger>
                <TabsTrigger value="waste">Waste</TabsTrigger>
                <TabsTrigger value="lifestyle">Lifestyle</TabsTrigger>
              </TabsList>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMissions.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    onStart={() => handleMissionAction(mission.id, "start")}
                    onComplete={() => handleMissionAction(mission.id, "complete")}
                    loading={actionLoading === mission.id}
                  />
                ))}
              </div>
            </Tabs>

            {filteredMissions.length === 0 && !loading && (
              <Card className="text-center py-12">
                <CardContent>
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-heading text-lg mb-2">No missions found</h3>
                  <p className="text-muted-foreground">Try selecting a different category</p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
