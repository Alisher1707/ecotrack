"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Zap, Home, Thermometer, Lightbulb } from "lucide-react"

interface EnergyCalculatorProps {
  onUpdate: (value: number) => void
  currentValue: number
}

export function EnergyCalculator({ onUpdate }: EnergyCalculatorProps) {
  const [homeSize, setHomeSize] = useState("medium")
  const [energySource, setEnergySource] = useState("mixed")
  const [monthlyBill, setMonthlyBill] = useState("")
  const [heatingCooling, setHeatingCooling] = useState([50])
  const [renewablePercent, setRenewablePercent] = useState([0])

  // Base emissions by home size (tons CO2 per year)
  const homeSizeEmissions = {
    small: 2.5,
    medium: 4.2,
    large: 6.8,
    very_large: 9.5,
  }

  // Energy source multipliers
  const energySourceMultipliers = {
    coal: 1.5,
    mixed: 1.0,
    natural_gas: 0.8,
    renewable: 0.1,
  }

  useEffect(() => {
    let baseEmissions = homeSizeEmissions[homeSize as keyof typeof homeSizeEmissions]

    // Apply energy source multiplier
    const sourceMultiplier = energySourceMultipliers[energySource as keyof typeof energySourceMultipliers]
    baseEmissions = baseEmissions * sourceMultiplier

    // Adjust for heating/cooling usage
    const hvacMultiplier = 0.7 + (heatingCooling[0] / 100) * 0.6 // 0.7 to 1.3 range
    baseEmissions = baseEmissions * hvacMultiplier

    // Adjust for renewable energy usage
    const renewableReduction = 1 - (renewablePercent[0] / 100) * 0.8 // Up to 80% reduction
    baseEmissions = baseEmissions * renewableReduction

    // If monthly bill is provided, use it as additional factor
    if (monthlyBill) {
      const billAmount = Number.parseFloat(monthlyBill)
      if (billAmount > 0) {
        // Rough estimate: $100/month = ~4 tons CO2/year
        const billBasedEmissions = ((billAmount * 12) / 100) * 4
        baseEmissions = (baseEmissions + billBasedEmissions) / 2 // Average the two estimates
      }
    }

    onUpdate(baseEmissions)
  }, [homeSize, energySource, monthlyBill, heatingCooling, renewablePercent]) // Removed onUpdate from dependency array to prevent infinite loop

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Home className="h-5 w-5 text-primary" />
            Home Details
          </CardTitle>
          <CardDescription>Basic information about your living space</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="home-size">Home Size</Label>
              <Select value={homeSize} onValueChange={setHomeSize}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small (&lt; 1000 sq ft)</SelectItem>
                  <SelectItem value="medium">Medium (1000-2000 sq ft)</SelectItem>
                  <SelectItem value="large">Large (2000-3000 sq ft)</SelectItem>
                  <SelectItem value="very_large">Very Large (&gt; 3000 sq ft)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="monthly-bill">Monthly Energy Bill ($)</Label>
              <Input
                id="monthly-bill"
                type="number"
                placeholder="150"
                value={monthlyBill}
                onChange={(e) => setMonthlyBill(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Energy Source
          </CardTitle>
          <CardDescription>Primary energy source for your area</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="energy-source">Energy Grid Type</Label>
            <Select value={energySource} onValueChange={setEnergySource}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="renewable">Renewable (Solar/Wind/Hydro)</SelectItem>
                <SelectItem value="natural_gas">Natural Gas</SelectItem>
                <SelectItem value="mixed">Mixed Grid (Average)</SelectItem>
                <SelectItem value="coal">Coal-Heavy Grid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Thermometer className="h-5 w-5 text-primary" />
            Heating & Cooling
          </CardTitle>
          <CardDescription>How much do you use heating and air conditioning?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Usage level: {heatingCooling[0]}%</Label>
            <Slider
              value={heatingCooling}
              onValueChange={setHeatingCooling}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Minimal use</span>
              <span>Heavy use</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Renewable Energy
          </CardTitle>
          <CardDescription>Personal renewable energy usage (solar panels, etc.)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Renewable energy: {renewablePercent[0]}%</Label>
            <Slider
              value={renewablePercent}
              onValueChange={setRenewablePercent}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>No renewables</span>
              <span>100% renewable</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
