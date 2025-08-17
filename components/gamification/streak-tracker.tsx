"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Flame, Calendar, Trophy } from "lucide-react"

interface StreakTrackerProps {
  currentStreak: number
  longestStreak: number
}

export function StreakTracker({ currentStreak, longestStreak }: StreakTrackerProps) {
  const getStreakLevel = (streak: number) => {
    if (streak >= 30) return { level: "Legendary", color: "bg-purple-100 text-purple-800 border-purple-200" }
    if (streak >= 14) return { level: "Champion", color: "bg-gold-100 text-gold-800 border-gold-200" }
    if (streak >= 7) return { level: "Committed", color: "bg-green-100 text-green-800 border-green-200" }
    if (streak >= 3) return { level: "Getting Started", color: "bg-blue-100 text-blue-800 border-blue-200" }
    return { level: "Beginner", color: "bg-gray-100 text-gray-800 border-gray-200" }
  }

  const streakLevel = getStreakLevel(currentStreak)
  const isOnFire = currentStreak >= 7

  return (
    <Card className={isOnFire ? "border-orange-200 bg-orange-50" : ""}>
      <CardHeader>
        <CardTitle className="font-heading text-lg flex items-center gap-2">
          <Flame className={`h-5 w-5 ${isOnFire ? "text-orange-500" : "text-muted-foreground"}`} />
          Activity Streak
        </CardTitle>
        <CardDescription>Keep your momentum going with daily eco-actions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-3xl font-heading font-bold text-primary mb-1">{currentStreak}</div>
          <div className="text-sm text-muted-foreground">days in a row</div>
          <Badge variant="outline" className={`mt-2 ${streakLevel.color}`}>
            {streakLevel.level}
          </Badge>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Trophy className="h-4 w-4 text-accent" />
            </div>
            <div className="text-sm font-medium">{longestStreak}</div>
            <div className="text-xs text-muted-foreground">best streak</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Calendar className="h-4 w-4 text-primary" />
            </div>
            <div className="text-sm font-medium">Today</div>
            <div className="text-xs text-muted-foreground">keep it up!</div>
          </div>
        </div>

        {currentStreak > 0 && (
          <div className="text-center text-xs text-muted-foreground">
            {currentStreak < 7
              ? `${7 - currentStreak} more days to reach "Committed" level!`
              : currentStreak < 14
                ? `${14 - currentStreak} more days to reach "Champion" level!`
                : currentStreak < 30
                  ? `${30 - currentStreak} more days to reach "Legendary" level!`
                  : "You've reached the highest streak level! 🎉"}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
