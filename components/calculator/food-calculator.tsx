"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Utensils, Beef, Carrot } from "lucide-react"

interface FoodCalculatorProps {
  onUpdate: (value: number) => void
  currentValue: number
}

export function FoodCalculator({ onUpdate }: FoodCalculatorProps) {
  const [dietType, setDietType] = useState("mixed")
  const [meatFrequency, setMeatFrequency] = useState([3])
  const [localFood, setLocalFood] = useState([50])
  const [foodWaste, setFoodWaste] = useState([20])

  // Carbon emission factors (tons CO2 per year)
  const dietEmissions = {
    vegan: 1.5,
    vegetarian: 1.7,
    pescatarian: 2.3,
    mixed: 2.5,
    heavy_meat: 3.3,
  }

  useEffect(() => {
    let baseEmissions = dietEmissions[dietType as keyof typeof dietEmissions]

    // Adjust for meat frequency (if not vegan/vegetarian)
    if (dietType === "mixed" || dietType === "heavy_meat") {
      const meatMultiplier = meatFrequency[0] / 7 // Convert weekly frequency to daily ratio
      baseEmissions = baseEmissions * (0.7 + 0.3 * meatMultiplier)
    }

    // Adjust for local food consumption (reduces emissions)
    const localMultiplier = 1 - (localFood[0] / 100) * 0.2 // Up to 20% reduction
    baseEmissions = baseEmissions * localMultiplier

    // Adjust for food waste (increases emissions)
    const wasteMultiplier = 1 + (foodWaste[0] / 100) * 0.3 // Up to 30% increase
    baseEmissions = baseEmissions * wasteMultiplier

    onUpdate(baseEmissions)
  }, [dietType, meatFrequency, localFood, foodWaste]) // Removed onUpdate from dependency array to prevent infinite loop

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Utensils className="h-5 w-5 text-primary" />
            Diet Type
          </CardTitle>
          <CardDescription>Your primary dietary preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="diet-type">Select Your Diet</Label>
            <Select value={dietType} onValueChange={setDietType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vegan">Vegan (Plant-based only)</SelectItem>
                <SelectItem value="vegetarian">Vegetarian (No meat)</SelectItem>
                <SelectItem value="pescatarian">Pescatarian (Fish only)</SelectItem>
                <SelectItem value="mixed">Mixed Diet (Moderate meat)</SelectItem>
                <SelectItem value="heavy_meat">High Meat Consumption</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {(dietType === "mixed" || dietType === "heavy_meat") && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Beef className="h-5 w-5 text-primary" />
              Meat Consumption
            </CardTitle>
            <CardDescription>How often do you eat meat per week?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Meat meals per week: {meatFrequency[0]}</Label>
              <Slider
                value={meatFrequency}
                onValueChange={setMeatFrequency}
                max={21}
                min={0}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Never</span>
                <span>Daily</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Carrot className="h-5 w-5 text-primary" />
            Local & Seasonal Food
          </CardTitle>
          <CardDescription>Percentage of locally sourced food</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Local food consumption: {localFood[0]}%</Label>
            <Slider value={localFood} onValueChange={setLocalFood} max={100} min={0} step={5} className="w-full" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>All imported</span>
              <span>All local</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Food Waste</CardTitle>
          <CardDescription>Estimated percentage of food you waste</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Food waste: {foodWaste[0]}%</Label>
            <Slider value={foodWaste} onValueChange={setFoodWaste} max={50} min={0} step={5} className="w-full" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>No waste</span>
              <span>High waste</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
