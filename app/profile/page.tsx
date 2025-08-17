"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, User, Trophy, Target, Award } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth/auth-provider"
import { LoginModal } from "@/components/auth/login-modal"
import { AchievementGrid } from "@/components/gamification/achievement-grid"
import { LevelProgress } from "@/components/gamification/level-progress"
import { StreakTracker } from "@/components/gamification/streak-tracker"
import { StatsOverview } from "@/components/gamification/stats-overview"

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: "missions" | "calculator" | "streak" | "social" | "impact"
  points: number
  unlocked: boolean
  unlockedAt?: Date
  progress?: number
  maxProgress?: number
}

export interface UserStats {
  totalPoints: number
  level: number
  currentLevelPoints: number
  nextLevelPoints: number
  missionsCompleted: number
  carbonSaved: number
  streakDays: number
  longestStreak: number
  joinedDate: Date
}

const sampleAchievements: Achievement[] = [
  {
    id: "first-mission",
    title: "First Steps",
    description: "Complete your first eco-mission",
    icon: "🌱",
    category: "missions",
    points: 50,
    unlocked: true,
    unlockedAt: new Date("2024-01-15"),
  },
  {
    id: "calculator-user",
    title: "Carbon Conscious",
    description: "Calculate your carbon footprint",
    icon: "📊",
    category: "calculator",
    points: 25,
    unlocked: true,
    unlockedAt: new Date("2024-01-10"),
  },
  {
    id: "week-streak",
    title: "Consistent Green",
    description: "Maintain a 7-day activity streak",
    icon: "🔥",
    category: "streak",
    points: 100,
    unlocked: false,
    progress: 5,
    maxProgress: 7,
  },
  {
    id: "mission-master",
    title: "Mission Master",
    description: "Complete 10 eco-missions",
    icon: "🏆",
    category: "missions",
    points: 200,
    unlocked: false,
    progress: 3,
    maxProgress: 10,
  },
  {
    id: "carbon-saver",
    title: "Carbon Saver",
    description: "Save 100kg of CO₂ through missions",
    icon: "🌍",
    category: "impact",
    points: 300,
    unlocked: false,
    progress: 45,
    maxProgress: 100,
  },
  {
    id: "social-butterfly",
    title: "Social Butterfly",
    description: "Share 5 achievements on social media",
    icon: "🦋",
    category: "social",
    points: 75,
    unlocked: false,
    progress: 2,
    maxProgress: 5,
  },
]

const mockUserStats: UserStats = {
  totalPoints: 425,
  level: 3,
  currentLevelPoints: 425,
  nextLevelPoints: 500,
  missionsCompleted: 3,
  carbonSaved: 45.2,
  streakDays: 5,
  longestStreak: 12,
  joinedDate: new Date("2024-01-01"),
}

export default function ProfilePage() {
  const { user, loading } = useAuth()
  const [achievements] = useState<Achievement[]>(sampleAchievements)
  const [userStats] = useState<UserStats>(mockUserStats)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const unlockedAchievements = achievements.filter((a) => a.unlocked)
  const progressAchievements = achievements.filter((a) => !a.unlocked && a.progress !== undefined)

  useEffect(() => {
    if (!loading && !user) {
      setShowLoginModal(true)
    }
  }, [user, loading])

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Show login modal if not authenticated
  if (!user) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
          <Card className="w-full max-w-md mx-4">
            <CardHeader className="text-center">
              <CardTitle className="font-heading text-2xl">Access Required</CardTitle>
              <CardDescription>
                Please sign in to view your profile and achievements
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button onClick={() => setShowLoginModal(true)} className="w-full mb-4">
                Sign In
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Back to Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </>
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
                <User className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-heading font-bold">Profile & Achievements</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* User Overview */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-heading text-2xl">{user?.name || "Eco Warrior"}</CardTitle>
                    <CardDescription>Member since {userStats.joinedDate.toLocaleDateString()}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-heading font-bold text-primary">{userStats.totalPoints}</div>
                    <div className="text-sm text-muted-foreground">total points</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <LevelProgress userStats={userStats} />
              </CardContent>
            </Card>

            <StatsOverview userStats={userStats} />
          </div>

          <div className="space-y-6">
            <StreakTracker currentStreak={userStats.streakDays} longestStreak={userStats.longestStreak} />

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Missions Completed</span>
                  <span className="font-medium">{userStats.missionsCompleted}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">CO₂ Saved</span>
                  <span className="font-medium">{userStats.carbonSaved}kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Current Level</span>
                  <span className="font-medium">Level {userStats.level}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Achievements</span>
                  <span className="font-medium">
                    {unlockedAchievements.length}/{achievements.length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Achievements Section */}
        <Tabs defaultValue="unlocked" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="unlocked" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Unlocked ({unlockedAchievements.length})
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              In Progress ({progressAchievements.length})
            </TabsTrigger>
            <TabsTrigger value="all" className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              All ({achievements.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unlocked">
            <AchievementGrid achievements={unlockedAchievements} showProgress={false} />
          </TabsContent>

          <TabsContent value="progress">
            <AchievementGrid achievements={progressAchievements} showProgress={true} />
          </TabsContent>

          <TabsContent value="all">
            <AchievementGrid achievements={achievements} showProgress={true} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
