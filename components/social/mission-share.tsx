"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShareButton } from "./share-button"
import { CheckCircle, Star } from "lucide-react"
import type { Mission } from "@/app/missions/page"

interface MissionShareProps {
  mission: Mission
  completedAt?: Date
}

export function MissionShare({ mission, completedAt }: MissionShareProps) {
  const shareText = `✅ Mission accomplished! Just completed "${mission.title}" on EcoTrack!

🎯 Challenge: ${mission.description}
🌱 Environmental Impact: ${mission.impact}
⭐ Points Earned: ${mission.points}

Every small action counts towards a greener future! Join me in making a difference 💚`

  return (
    <Card className="border-green-200 bg-green-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <div>
              <CardTitle className="font-heading text-green-800">Mission Completed!</CardTitle>
              <CardDescription className="text-green-700">{mission.title}</CardDescription>
            </div>
          </div>
          <Badge variant="default" className="bg-green-600 flex items-center gap-1">
            <Star className="h-3 w-3" />+{mission.points}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white rounded-lg border border-green-200">
          <div className="text-sm">
            <div className="font-medium text-green-800 mb-1">Impact Achieved:</div>
            <div className="text-green-700">{mission.impact}</div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-green-700">
            {completedAt && `Completed on ${completedAt.toLocaleDateString()}`}
          </div>
          <ShareButton
            title={`Mission Completed: ${mission.title}`}
            text={shareText}
            hashtags={["EcoMission", "ClimateAction", "EcoTrack", "Sustainability"]}
            size="sm"
            variant="default"
          />
        </div>
      </CardContent>
    </Card>
  )
}
