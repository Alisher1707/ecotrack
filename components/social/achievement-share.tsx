"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShareButton } from "./share-button"
import { Trophy, Star } from "lucide-react"
import type { Achievement } from "@/app/profile/page"

interface AchievementShareProps {
  achievement: Achievement
  userLevel: number
  totalPoints: number
}

export function AchievementShare({ achievement, userLevel, totalPoints }: AchievementShareProps) {
  const shareText = `🎉 Just unlocked "${achievement.title}" on EcoTrack! ${achievement.description} 
  
🌱 Level ${userLevel} • ${totalPoints} points earned
💚 Making a difference, one eco-action at a time!`

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{achievement.icon}</div>
            <div>
              <CardTitle className="font-heading flex items-center gap-2">
                {achievement.title}
                <Trophy className="h-4 w-4 text-primary" />
              </CardTitle>
              <CardDescription>{achievement.description}</CardDescription>
            </div>
          </div>
          <Badge variant="default" className="flex items-center gap-1">
            <Star className="h-3 w-3" />+{achievement.points}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Share your achievement with friends!</div>
          <ShareButton
            title={`Achievement Unlocked: ${achievement.title}`}
            text={shareText}
            hashtags={["EcoTrack", "Achievement", "ClimateAction", "Sustainability"]}
            size="sm"
          />
        </div>
      </CardContent>
    </Card>
  )
}
