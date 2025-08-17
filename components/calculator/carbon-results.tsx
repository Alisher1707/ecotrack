"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingDown, Target, AlertTriangle } from "lucide-react"
import type { CarbonData } from "@/app/calculator/page"

interface CarbonResultsProps {
  carbonData: CarbonData
}

export function CarbonResults({ carbonData }: CarbonResultsProps) {
  const totalCarbon = carbonData.transport + carbonData.food + carbonData.energy
  const globalAverage = 4.8
  const parisTarget = 2.3 // Paris Agreement target per person

  const getImpactLevel = (carbon: number) => {
    if (carbon <= parisTarget) return { level: "excellent", color: "bg-green-500", text: "Excellent" }
    if (carbon <= globalAverage) return { level: "good", color: "bg-yellow-500", text: "Good" }
    if (carbon <= globalAverage * 1.5) return { level: "average", color: "bg-orange-500", text: "Above Average" }
    return { level: "high", color: "bg-red-500", text: "High Impact" }
  }

  const impact = getImpactLevel(totalCarbon)
  const reductionNeeded = Math.max(0, totalCarbon - parisTarget)

  if (totalCarbon === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg">Get Started</CardTitle>
          <CardDescription>Complete the calculator to see your results</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Fill in your transport, food, and energy usage to calculate your carbon footprint.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg">Impact Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Environmental Impact</span>
            <Badge variant={impact.level === "excellent" ? "default" : "secondary"} className={impact.color}>
              {impact.text}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Paris Agreement Target</span>
              <span className="font-medium">{parisTarget} tons</span>
            </div>
            <Progress value={(parisTarget / totalCarbon) * 100} className="h-2" />
          </div>

          {reductionNeeded > 0 && (
            <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg border border-orange-200">
              <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-orange-800">Reduction Needed</p>
                <p className="text-orange-700">
                  Reduce by {reductionNeeded.toFixed(1)} tons CO₂ to meet climate targets
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg">Quick Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {carbonData.transport > 1.5 && (
            <div className="flex items-start gap-2 text-sm">
              <TrendingDown className="h-4 w-4 text-primary mt-0.5" />
              <span>Consider public transport, cycling, or electric vehicles to reduce transport emissions</span>
            </div>
          )}
          {carbonData.food > 2 && (
            <div className="flex items-start gap-2 text-sm">
              <TrendingDown className="h-4 w-4 text-primary mt-0.5" />
              <span>Reduce meat consumption and choose local, seasonal foods</span>
            </div>
          )}
          {carbonData.energy > 2 && (
            <div className="flex items-start gap-2 text-sm">
              <TrendingDown className="h-4 w-4 text-primary mt-0.5" />
              <span>Improve home insulation and consider renewable energy sources</span>
            </div>
          )}
          {totalCarbon <= parisTarget && (
            <div className="flex items-start gap-2 text-sm text-green-700">
              <Target className="h-4 w-4 text-green-600 mt-0.5" />
              <span>Great job! You're meeting climate targets. Keep up the good work!</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
