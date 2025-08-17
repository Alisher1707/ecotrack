"use client"

import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Star, TrendingUp } from "lucide-react"
import type { UserStats } from "@/app/profile/page"

interface LevelProgressProps {
  userStats: UserStats
}

export function LevelProgress({ userStats }: LevelProgressProps) {
  const { level, currentLevelPoints, nextLevelPoints } = userStats
  const progressToNext =
    ((currentLevelPoints % 100) / (nextLevelPoints - Math.floor(currentLevelPoints / 100) * 100)) * 100
  const pointsNeeded = nextLevelPoints - currentLevelPoints

  const getLevelTitle = (level: number) => {
    if (level >= 10) return "Eco Champion"
    if (level >= 7) return "Green Guardian"
    if (level >= 5) return "Earth Protector"
    if (level >= 3) return "Eco Warrior"
    return "Green Beginner"
  }

  const getLevelColor = (level: number) => {
    if (level >= 10) return "bg-purple-100 text-purple-800 border-purple-200"
    if (level >= 7) return "bg-blue-100 text-blue-800 border-blue-200"
    if (level >= 5) return "bg-green-100 text-green-800 border-green-200"
    if (level >= 3) return "bg-yellow-100 text-yellow-800 border-yellow-200"
    return "bg-gray-100 text-gray-800 border-gray-200"
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/20">
            <Star className="h-6 w-6 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-heading font-bold">Level {level}</span>
              <Badge variant="outline" className={getLevelColor(level)}>
                {getLevelTitle(level)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {pointsNeeded} points to Level {level + 1}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold">{currentLevelPoints}</div>
          <div className="text-xs text-muted-foreground">/ {nextLevelPoints} XP</div>
        </div>
      </div>

      <div className="space-y-2">
        <Progress value={progressToNext} className="h-3" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Level {level}</span>
          <span>Level {level + 1}</span>
        </div>
      </div>

      {pointsNeeded <= 50 && (
        <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg border border-primary/20">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">Almost there! Complete one more mission to level up!</span>
        </div>
      )}
    </div>
  )
}
