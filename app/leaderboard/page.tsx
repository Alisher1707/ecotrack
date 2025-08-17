"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Trophy, Users, Medal, Crown } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth/auth-provider"

interface LeaderboardUser {
  id: string
  name: string
  points: number
  level: number
  missionsCompleted: number
  carbonSaved: number
  streak: number
  rank: number
}

const mockLeaderboardData: LeaderboardUser[] = [
  {
    id: "1",
    name: "Alex Green",
    points: 2450,
    level: 8,
    missionsCompleted: 25,
    carbonSaved: 156.7,
    streak: 21,
    rank: 1,
  },
  {
    id: "2",
    name: "Sarah Eco",
    points: 2280,
    level: 7,
    missionsCompleted: 23,
    carbonSaved: 142.3,
    streak: 15,
    rank: 2,
  },
  {
    id: "3",
    name: "Mike Earth",
    points: 2150,
    level: 7,
    missionsCompleted: 21,
    carbonSaved: 138.9,
    streak: 12,
    rank: 3,
  },
  {
    id: "4",
    name: "Emma Nature",
    points: 1980,
    level: 6,
    missionsCompleted: 19,
    carbonSaved: 125.4,
    streak: 8,
    rank: 4,
  },
  {
    id: "5",
    name: "David Clean",
    points: 1850,
    level: 6,
    missionsCompleted: 18,
    carbonSaved: 118.2,
    streak: 18,
    rank: 5,
  },
  {
    id: "6",
    name: "Lisa Planet",
    points: 1720,
    level: 5,
    missionsCompleted: 16,
    carbonSaved: 109.8,
    streak: 6,
    rank: 6,
  },
  {
    id: "7",
    name: "Tom Sustain",
    points: 1650,
    level: 5,
    missionsCompleted: 15,
    carbonSaved: 102.5,
    streak: 9,
    rank: 7,
  },
  {
    id: "8",
    name: "Anna Recycle",
    points: 1580,
    level: 5,
    missionsCompleted: 14,
    carbonSaved: 98.7,
    streak: 4,
    rank: 8,
  },
  {
    id: "9",
    name: "Chris Solar",
    points: 1420,
    level: 4,
    missionsCompleted: 13,
    carbonSaved: 89.3,
    streak: 11,
    rank: 9,
  },
  {
    id: "10",
    name: "Maya Wind",
    points: 1350,
    level: 4,
    missionsCompleted: 12,
    carbonSaved: 85.1,
    streak: 7,
    rank: 10,
  },
]

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [timeframe, setTimeframe] = useState<"weekly" | "monthly" | "alltime">("alltime")
  const [category, setCategory] = useState<"points" | "missions" | "carbon" | "streak">("points")

  const getSortedData = () => {
    const sortKey =
      category === "points"
        ? "points"
        : category === "missions"
          ? "missionsCompleted"
          : category === "carbon"
            ? "carbonSaved"
            : "streak"

    return [...mockLeaderboardData].sort((a, b) => b[sortKey] - a[sortKey])
  }

  const sortedData = getSortedData()
  const userRank = sortedData.findIndex((u) => u.id === user?.id) + 1

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />
    return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
  }

  const getCategoryValue = (user: LeaderboardUser) => {
    switch (category) {
      case "points":
        return `${user.points} pts`
      case "missions":
        return `${user.missionsCompleted} missions`
      case "carbon":
        return `${user.carbonSaved}kg CO₂`
      case "streak":
        return `${user.streak} days`
      default:
        return `${user.points} pts`
    }
  }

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
                <Trophy className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-heading font-bold">Leaderboard</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* User's Rank Card */}
        {user && userRank > 0 && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Your Ranking</CardTitle>
              <CardDescription>See how you compare to other eco-warriors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/20">
                    {getRankIcon(userRank)}
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold">{user.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Rank #{userRank} • Level {user.level || 3}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-primary">{user.points || 425}</div>
                  <div className="text-sm text-muted-foreground">points</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Tabs value={category} onValueChange={(value) => setCategory(value as any)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="points">Points</TabsTrigger>
              <TabsTrigger value="missions">Missions</TabsTrigger>
              <TabsTrigger value="carbon">CO₂ Saved</TabsTrigger>
              <TabsTrigger value="streak">Streak</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs value={timeframe} onValueChange={(value) => setTimeframe(value as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="weekly">This Week</TabsTrigger>
              <TabsTrigger value="monthly">This Month</TabsTrigger>
              <TabsTrigger value="alltime">All Time</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Top 3 Podium */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-heading text-center">Top Eco-Warriors</CardTitle>
            <CardDescription className="text-center">Leading the charge in environmental action</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {sortedData.slice(0, 3).map((user, index) => (
                <div
                  key={user.id}
                  className={`text-center ${index === 0 ? "order-2 md:order-1" : index === 1 ? "order-1 md:order-2" : "order-3"}`}
                >
                  <div className={`relative mb-4 ${index === 0 ? "scale-110" : ""}`}>
                    <Avatar className="w-16 h-16 mx-auto border-4 border-primary/20">
                      <AvatarFallback className="text-lg font-semibold">
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -top-2 -right-2">{getRankIcon(index + 1)}</div>
                  </div>
                  <h3 className="font-heading font-semibold mb-1">{user.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">Level {user.level}</p>
                  <Badge variant={index === 0 ? "default" : "secondary"} className="mb-2">
                    {getCategoryValue(user)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Full Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Full Rankings
            </CardTitle>
            <CardDescription>Complete leaderboard for all eco-warriors</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sortedData.map((leaderUser, index) => (
                <div
                  key={leaderUser.id}
                  className={`flex items-center justify-between p-4 rounded-lg border transition-colors hover:bg-muted/50 ${
                    leaderUser.id === user?.id ? "border-primary/20 bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8">{getRankIcon(index + 1)}</div>
                    <Avatar className="w-10 h-10">
                      <AvatarFallback>
                        {leaderUser.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium">{leaderUser.name}</h4>
                      <p className="text-sm text-muted-foreground">Level {leaderUser.level}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{getCategoryValue(leaderUser)}</div>
                    <div className="text-sm text-muted-foreground">
                      {category !== "missions" && `${leaderUser.missionsCompleted} missions`}
                      {category === "missions" && `${leaderUser.points} points`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
