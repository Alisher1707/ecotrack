"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Car, Utensils, Zap, Trash2, Heart, CheckCircle } from "lucide-react"
import type { Mission } from "@/app/missions/page"

interface MissionCardProps {
  mission: Mission
  onStart: () => Promise<void>
  onComplete: () => Promise<void>
  loading?: boolean
}

const categoryIcons = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  waste: Trash2,
  lifestyle: Heart,
}

const difficultyColors = {
  easy: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  hard: "bg-red-100 text-red-800 border-red-200",
}

const statusColors = {
  available: "border-border",
  active: "border-accent bg-accent/5",
  completed: "border-primary bg-primary/5",
}

export function MissionCard({ mission, onStart, onComplete }: MissionCardProps) {
  const CategoryIcon = categoryIcons[mission.category]

  return (
    <Card className={`transition-all hover:shadow-md ${statusColors[mission.status]}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <CategoryIcon className="h-5 w-5 text-primary" />
            <Badge variant="outline" className={difficultyColors[mission.difficulty]}>
              {mission.difficulty}
            </Badge>
          </div>
          {mission.status === "completed" && <CheckCircle className="h-5 w-5 text-primary" />}
        </div>
        <CardTitle className="font-heading text-lg">{mission.title}</CardTitle>
        <CardDescription>{mission.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Mission Stats */}
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-primary">{mission.points}</div>
            <div className="text-muted-foreground">points</div>
          </div>
          <div className="text-center">
            <div className="font-semibold">{mission.duration}</div>
            <div className="text-muted-foreground">duration</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-accent">{mission.impact}</div>
            <div className="text-muted-foreground">impact</div>
          </div>
        </div>

        {/* Progress Bar for Active Missions */}
        {mission.status === "active" && mission.progress !== undefined && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{mission.progress}%</span>
            </div>
            <Progress value={mission.progress} className="h-2" />
          </div>
        )}

        {/* Requirements */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Requirements:</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            {mission.requirements.map((req, index) => (
              <li key={index} className="flex items-start gap-1">
                <span className="text-primary mt-0.5">•</span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          {mission.status === "available" && (
            <Button onClick={onStart} className="w-full">
              Start Mission
            </Button>
          )}
          {mission.status === "active" && (
            <div className="space-y-2">
              <Button onClick={onComplete} className="w-full">
                Mark Complete
              </Button>
              <div className="text-xs text-center text-muted-foreground">Mission in progress...</div>
            </div>
          )}
          {mission.status === "completed" && (
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-primary">
                <CheckCircle className="h-4 w-4" />
                <span className="font-medium">Completed!</span>
              </div>
              {mission.completedAt && (
                <div className="text-xs text-muted-foreground">
                  Completed on {mission.completedAt.toLocaleDateString()}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
