"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Leaf } from "lucide-react"
import type { UserStats } from "@/app/profile/page"

interface StatsOverviewProps {
  userStats: UserStats
}

export function StatsOverview({ userStats }: StatsOverviewProps) {
  const daysSinceJoined = Math.floor((Date.now() - userStats.joinedDate.getTime()) / (1000 * 60 * 60 * 24))
  const avgPointsPerDay = daysSinceJoined > 0 ? (userStats.totalPoints / daysSinceJoined).toFixed(1) : "0"

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="font-heading text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Progress Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Total Points</span>
            <span className="font-semibold">{userStats.totalPoints}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Current Level</span>
            <span className="font-semibold">Level {userStats.level}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Avg Points/Day</span>
            <span className="font-semibold">{avgPointsPerDay}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Days Active</span>
            <span className="font-semibold">{daysSinceJoined}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="font-heading text-lg flex items-center gap-2">
            <Leaf className="h-5 w-5 text-accent" />
            Environmental Impact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">CO₂ Saved</span>
            <span className="font-semibold">{userStats.carbonSaved}kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Missions Completed</span>
            <span className="font-semibold">{userStats.missionsCompleted}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Current Streak</span>
            <span className="font-semibold">{userStats.streakDays} days</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Best Streak</span>
            <span className="font-semibold">{userStats.longestStreak} days</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
