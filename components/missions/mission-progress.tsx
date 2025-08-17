"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Car, Utensils, Zap, Trash2, Heart, MoreHorizontal, CheckCircle, X } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { Mission } from "@/app/missions/page"

interface MissionProgressProps {
  mission: Mission
  onComplete: () => Promise<void>
  onAbandon: () => Promise<void>
  onProgressUpdate?: (progress: number) => Promise<void>
  loading?: boolean
}

const categoryIcons = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  waste: Trash2,
  lifestyle: Heart,
}

export function MissionProgress({ mission, onComplete, onAbandon }: MissionProgressProps) {
  const CategoryIcon = categoryIcons[mission.category]
  const progress = mission.progress || 0

  return (
    <Card className="border-accent/20 bg-accent/5">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <CategoryIcon className="h-5 w-5 text-accent" />
            <div>
              <h4 className="font-heading font-medium">{mission.title}</h4>
              <p className="text-sm text-muted-foreground">
                {mission.duration} • {mission.points} points
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
              {progress}% complete
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onComplete} className="text-primary">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark Complete
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onAbandon} className="text-destructive">
                  <X className="h-4 w-4 mr-2" />
                  Abandon Mission
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Started</span>
            <span>{progress < 100 ? "In Progress" : "Ready to Complete"}</span>
          </div>
        </div>

        {progress >= 100 && (
          <div className="mt-3 p-2 bg-primary/10 rounded-md border border-primary/20">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-primary">Mission Complete!</span>
              <Button size="sm" onClick={onComplete}>
                Claim Reward
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
