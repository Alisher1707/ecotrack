"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShareButton } from "./share-button"
import { Leaf, TrendingDown, TrendingUp } from "lucide-react"
import type { CarbonData } from "@/app/calculator/page"

interface CarbonFootprintShareProps {
  carbonData: CarbonData
  totalCarbon: number
  globalAverage: number
}

export function CarbonFootprintShare({ carbonData, totalCarbon, globalAverage }: CarbonFootprintShareProps) {
  const isBelow = totalCarbon < globalAverage
  const percentage = (((globalAverage - totalCarbon) / globalAverage) * 100).toFixed(1)

  const shareText = isBelow
    ? `🌍 Great news! My carbon footprint is ${totalCarbon.toFixed(1)} tons CO₂/year - that's ${percentage}% below the global average!

🚗 Transport: ${carbonData.transport.toFixed(1)}t
🍽️ Food: ${carbonData.food.toFixed(1)}t  
⚡ Energy: ${carbonData.energy.toFixed(1)}t

Calculate yours on EcoTrack and join the climate action movement! 💚`
    : `🌍 Just calculated my carbon footprint: ${totalCarbon.toFixed(1)} tons CO₂/year

🚗 Transport: ${carbonData.transport.toFixed(1)}t
🍽️ Food: ${carbonData.food.toFixed(1)}t
⚡ Energy: ${carbonData.energy.toFixed(1)}t

Time to take action! Join me on EcoTrack to reduce our environmental impact 🌱`

  return (
    <Card className="border-accent/20 bg-accent/5">
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2">
          <Leaf className="h-5 w-5 text-primary" />
          Share Your Carbon Footprint
        </CardTitle>
        <CardDescription>Inspire others to calculate and reduce their environmental impact</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center p-4 bg-background rounded-lg border">
          <div className="text-center">
            <div className="text-3xl font-heading font-bold text-primary mb-1">{totalCarbon.toFixed(1)} tons</div>
            <div className="text-sm text-muted-foreground mb-2">CO₂ per year</div>
            <div
              className={`flex items-center justify-center gap-1 text-sm ${
                isBelow ? "text-green-600" : "text-orange-600"
              }`}
            >
              {isBelow ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
              {isBelow ? `${percentage}% below` : `Above`} global average
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Share your results and inspire climate action</div>
          <ShareButton
            title="My Carbon Footprint Results"
            text={shareText}
            hashtags={["CarbonFootprint", "ClimateAction", "EcoTrack", "Sustainability"]}
            size="sm"
          />
        </div>
      </CardContent>
    </Card>
  )
}
