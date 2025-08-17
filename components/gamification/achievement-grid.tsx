"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Lock, CheckCircle, Clock } from "lucide-react"
import type { Achievement } from "@/app/profile/page"

interface AchievementGridProps {
  achievements: Achievement[]
  showProgress: boolean
}

const categoryColors = {
  missions: "bg-green-100 text-green-800 border-green-200",
  calculator: "bg-blue-100 text-blue-800 border-blue-200",
  streak: "bg-orange-100 text-orange-800 border-orange-200",
  social: "bg-purple-100 text-purple-800 border-purple-200",
  impact: "bg-emerald-100 text-emerald-800 border-emerald-200",
}

export function AchievementGrid({ achievements, showProgress }: AchievementGridProps) {
  if (achievements.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading text-lg mb-2">No achievements yet</h3>
          <p className="text-muted-foreground">Complete missions and activities to unlock achievements</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {achievements.map((achievement) => (
        <Card
          key={achievement.id}
          className={`transition-all hover:shadow-md ${
            achievement.unlocked ? "border-primary/20 bg-primary/5" : "border-muted bg-muted/20"
          }`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className={`text-2xl ${achievement.unlocked ? "" : "grayscale opacity-50"}`}>
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    {achievement.title}
                    {achievement.unlocked && <CheckCircle className="h-4 w-4 text-primary" />}
                  </CardTitle>
                  <Badge variant="outline" className={categoryColors[achievement.category]}>
                    {achievement.category}
                  </Badge>
                </div>
              </div>
              {!achievement.unlocked && <Lock className="h-4 w-4 text-muted-foreground" />}
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <CardDescription>{achievement.description}</CardDescription>

            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-primary">+{achievement.points} points</span>
              {achievement.unlocked && achievement.unlockedAt && (
                <span className="text-muted-foreground">{achievement.unlockedAt.toLocaleDateString()}</span>
              )}
            </div>

            {showProgress && !achievement.unlocked && achievement.progress !== undefined && achievement.maxProgress && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Progress
                  </span>
                  <span>
                    {achievement.progress}/{achievement.maxProgress}
                  </span>
                </div>
                <Progress value={(achievement.progress / achievement.maxProgress) * 100} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
