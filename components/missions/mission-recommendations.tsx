"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Lightbulb, TrendingUp } from "lucide-react"
import type { Mission } from "@/app/missions/page"
import type { CarbonData } from "@/app/calculator/page"

interface MissionRecommendationsProps {
  carbonData: CarbonData
  availableMissions: Mission[]
  onStartMission: (missionId: string) => void
}

export function MissionRecommendations({ carbonData, availableMissions, onStartMission }: MissionRecommendationsProps) {
  // Recommend missions based on highest carbon footprint areas
  const getRecommendations = () => {
    const recommendations: { category: keyof CarbonData; missions: Mission[] }[] = []

    // Sort carbon data by highest impact
    const sortedCategories = Object.entries(carbonData)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2) // Top 2 categories

    sortedCategories.forEach(([category, value]) => {
      if (value > 0) {
        const categoryMissions = availableMissions
          .filter(
            (m) =>
              m.category === category ||
              (category === "transport" && m.category === "transport") ||
              (category === "food" && m.category === "food") ||
              (category === "energy" && m.category === "energy"),
          )
          .slice(0, 2) // Top 2 missions per category

        if (categoryMissions.length > 0) {
          recommendations.push({
            category: category as keyof CarbonData,
            missions: categoryMissions,
          })
        }
      }
    })

    return recommendations
  }

  const recommendations = getRecommendations()

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Mission Recommendations
          </CardTitle>
          <CardDescription>Complete the carbon calculator to get personalized mission recommendations</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-primary" />
          Recommended for You
        </CardTitle>
        <CardDescription>Based on your carbon footprint, these missions will have the biggest impact</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {recommendations.map(({ category, missions }) => (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-accent" />
              <h4 className="font-medium capitalize">High Impact: {category}</h4>
              <Badge variant="outline" className="text-xs">
                {carbonData[category].toFixed(1)} tons CO₂
              </Badge>
            </div>
            <div className="grid gap-3">
              {missions.map((mission) => (
                <div key={mission.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <h5 className="font-medium">{mission.title}</h5>
                    <p className="text-sm text-muted-foreground">
                      {mission.impact} • {mission.points} points
                    </p>
                  </div>
                  <Button size="sm" onClick={() => onStartMission(mission.id)}>
                    Start
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
