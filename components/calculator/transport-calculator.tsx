"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Car, Plane, Bus } from "lucide-react"

interface TransportCalculatorProps {
  onUpdate: (value: number) => void
  currentValue: number
}

export function TransportCalculator({ onUpdate }: TransportCalculatorProps) {
  const [carMiles, setCarMiles] = useState("")
  const [carType, setCarType] = useState("average")
  const [flights, setFlights] = useState("")
  const [publicTransport, setPublicTransport] = useState("")

  // Carbon emission factors (kg CO2 per mile/km)
  const emissionFactors = {
    car: {
      electric: 0.0,
      hybrid: 0.2,
      average: 0.4,
      suv: 0.6,
    },
    flight: 0.5, // per mile
    publicTransport: 0.1, // per mile
  }

  useEffect(() => {
    const carEmissions =
      (Number.parseFloat(carMiles) || 0) * emissionFactors.car[carType as keyof typeof emissionFactors.car]
    const flightEmissions = (Number.parseFloat(flights) || 0) * emissionFactors.flight
    const publicEmissions = (Number.parseFloat(publicTransport) || 0) * emissionFactors.publicTransport

    const totalEmissions = ((carEmissions + flightEmissions + publicEmissions) * 365) / 1000 // Convert to tons per year
    onUpdate(totalEmissions)
  }, [carMiles, carType, flights, publicTransport]) // Removed onUpdate from dependency array to prevent infinite loop

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Car className="h-5 w-5 text-primary" />
            Personal Vehicle
          </CardTitle>
          <CardDescription>Daily car usage and vehicle type</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="car-miles">Daily Miles Driven</Label>
              <Input
                id="car-miles"
                type="number"
                placeholder="0"
                value={carMiles}
                onChange={(e) => setCarMiles(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="car-type">Vehicle Type</Label>
              <Select value={carType} onValueChange={setCarType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="electric">Electric Vehicle</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="average">Average Car</SelectItem>
                  <SelectItem value="suv">SUV/Truck</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Plane className="h-5 w-5 text-primary" />
            Air Travel
          </CardTitle>
          <CardDescription>Annual flight miles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="flights">Annual Flight Miles</Label>
            <Input
              id="flights"
              type="number"
              placeholder="0"
              value={flights}
              onChange={(e) => setFlights(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Domestic flight: ~500-1500 miles, International: 3000+ miles
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Bus className="h-5 w-5 text-primary" />
            Public Transport
          </CardTitle>
          <CardDescription>Daily public transportation usage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="public-transport">Daily Miles (Bus/Train/Metro)</Label>
            <Input
              id="public-transport"
              type="number"
              placeholder="0"
              value={publicTransport}
              onChange={(e) => setPublicTransport(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
