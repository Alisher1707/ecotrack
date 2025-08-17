"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Calculator, Car, Utensils, Zap, Leaf, Save, History } from "lucide-react"
import Link from "next/link"
import { TransportCalculator } from "@/components/calculator/transport-calculator"
import { FoodCalculator } from "@/components/calculator/food-calculator"
import { EnergyCalculator } from "@/components/calculator/energy-calculator"
import { CarbonResults } from "@/components/calculator/carbon-results"
import { CarbonFootprintShare } from "@/components/social/carbon-footprint-share"
import { useAuth } from "@/components/auth/auth-provider"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

export interface CarbonData {
  transport: number
  food: number
  energy: number
}

export default function CalculatorPage() {
  const [carbonData, setCarbonData] = useState<CarbonData>({
    transport: 0,
    food: 0,
    energy: 0,
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [showHistory, setShowHistory] = useState(false)

  const { user } = useAuth()
  const { toast } = useToast()

  const totalCarbon = carbonData.transport + carbonData.food + carbonData.energy
  const globalAverage = 4.8 // tons CO2 per year globally
  const progressPercentage = Math.min((totalCarbon / globalAverage) * 100, 100)

  useEffect(() => {
    if (user) {
      loadCarbonHistory()
    }
  }, [user])

  const loadCarbonHistory = async () => {
    if (!user) return

    setLoading(true)
    try {
      const response = await apiClient.getCarbonHistory()
      if (response.success && response.data) {
        setHistory(response.data)
        // Load the most recent calculation if available
        if (response.data.length > 0) {
          const latest = response.data[0]
          setCarbonData({
            transport: latest.transport || 0,
            food: latest.food || 0,
            energy: latest.energy || 0,
          })
        }
      }
    } catch (error) {
      console.error("Failed to load carbon history:", error)
    } finally {
      setLoading(false)
    }
  }

  const saveCalculation = async () => {
    if (!user || totalCarbon === 0) return

    setSaving(true)
    try {
      const response = await apiClient.calculateCarbon({
        transport: carbonData.transport,
        food: carbonData.food,
        energy: carbonData.energy,
        total: totalCarbon,
      })

      if (response.success) {
        toast({
          title: "Calculation Saved",
          description: "Your carbon footprint has been saved to your profile.",
        })
        // Reload history to show the new entry
        await loadCarbonHistory()
      } else {
        throw new Error(response.error || "Failed to save calculation")
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Failed to save calculation",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const updateCarbonData = useCallback((category: keyof CarbonData, value: number) => {
    setCarbonData((prev) => ({
      ...prev,
      [category]: value,
    }))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Calculator className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-heading font-bold">Carbon Footprint Calculator</h1>
              </div>
            </div>
            {user && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)} disabled={loading}>
                  <History className="h-4 w-4 mr-2" />
                  History
                </Button>
                <Button size="sm" onClick={saveCalculation} disabled={saving || totalCarbon === 0}>
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {showHistory && user && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-heading">Your Carbon Footprint History</CardTitle>
              <CardDescription>Track your progress over time</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-muted-foreground">Loading history...</p>
              ) : history.length > 0 ? (
                <div className="space-y-3">
                  {history.slice(0, 5).map((entry, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">{entry.total?.toFixed(1) || 0} tons CO₂</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        T: {entry.transport?.toFixed(1) || 0} | F: {entry.food?.toFixed(1) || 0} | E:{" "}
                        {entry.energy?.toFixed(1) || 0}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No calculations saved yet.</p>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calculator Section */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-primary" />
                  Calculate Your Environmental Impact
                </CardTitle>
                <CardDescription>
                  Track your daily activities to understand your carbon footprint across transport, food, and energy
                  consumption.
                </CardDescription>
              </CardHeader>
            </Card>

            <Tabs defaultValue="transport" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="transport" className="flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  Transport
                </TabsTrigger>
                <TabsTrigger value="food" className="flex items-center gap-2">
                  <Utensils className="h-4 w-4" />
                  Food
                </TabsTrigger>
                <TabsTrigger value="energy" className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Energy
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transport">
                <TransportCalculator
                  onUpdate={(value) => updateCarbonData("transport", value)}
                  currentValue={carbonData.transport}
                />
              </TabsContent>

              <TabsContent value="food">
                <FoodCalculator onUpdate={(value) => updateCarbonData("food", value)} currentValue={carbonData.food} />
              </TabsContent>

              <TabsContent value="energy">
                <EnergyCalculator
                  onUpdate={(value) => updateCarbonData("energy", value)}
                  currentValue={carbonData.energy}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Your Carbon Footprint</CardTitle>
                <CardDescription>Annual CO₂ emissions estimate</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-heading font-bold text-primary">{totalCarbon.toFixed(1)}</div>
                  <div className="text-sm text-muted-foreground">tons CO₂/year</div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>vs Global Average</span>
                    <span className="font-medium">{globalAverage} tons</span>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                  <div className="text-xs text-muted-foreground text-center">
                    {totalCarbon < globalAverage ? "Below" : "Above"} global average
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-1">
                      <Car className="h-3 w-3" />
                      Transport
                    </span>
                    <span className="font-medium">{carbonData.transport.toFixed(1)} tons</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-1">
                      <Utensils className="h-3 w-3" />
                      Food
                    </span>
                    <span className="font-medium">{carbonData.food.toFixed(1)} tons</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3" />
                      Energy
                    </span>
                    <span className="font-medium">{carbonData.energy.toFixed(1)} tons</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <CarbonResults carbonData={carbonData} />

            {totalCarbon > 0 && (
              <CarbonFootprintShare carbonData={carbonData} totalCarbon={totalCarbon} globalAverage={globalAverage} />
            )}

            {totalCarbon > 0 && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="font-heading text-lg text-primary">Ready to Reduce?</CardTitle>
                  <CardDescription>Start with personalized eco-challenges</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/missions">
                    <Button className="w-full">View Eco Challenges</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
