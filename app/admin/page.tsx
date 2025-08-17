"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Users,
  Target,
  BookOpen,
  TrendingUp,
  AlertCircle,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Loader2,
} from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

interface AdminStats {
  totalUsers: number
  activeUsers: number
  totalMissions: number
  completedMissions: number
  totalArticles: number
  carbonSaved: number
  pendingReports: number
}

interface User {
  id: string
  name: string
  email: string
  joinDate: string
  status: string
  level: number
  points: number
}

interface Mission {
  id: string
  title: string
  category: string
  submissions: number
  status: string
  createdAt: string
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [missions, setMissions] = useState<Mission[]>([])
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      // Check if user is admin (in real app, this would be a proper role check)
      if (user.email?.includes("admin") || user.name?.toLowerCase().includes("admin")) {
        loadAdminData()
      }
    }
  }, [user])

  const loadAdminData = async () => {
    setLoading(true)
    try {
      // Load admin stats
      const statsResponse = await apiClient.getAdminStats()
      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data)
      }

      // Load users
      const usersResponse = await apiClient.getUsers()
      if (usersResponse.success && usersResponse.data) {
        setUsers(usersResponse.data.slice(0, 10)) // Show first 10 users
      }

      // Load missions (using regular missions endpoint for now)
      const missionsResponse = await apiClient.getMissions()
      if (missionsResponse.success && missionsResponse.data) {
        const missionData = Array.isArray(missionsResponse.data) ? missionsResponse.data : []
        setMissions(missionData.slice(0, 10)) // Show first 10 missions
      }
    } catch (error) {
      console.error("Failed to load admin data:", error)
      toast({
        title: "Load Failed",
        description: "Failed to load admin dashboard data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleExportReport = async () => {
    if (!stats) return

    setActionLoading("export")
    try {
      const reportData = {
        generatedAt: new Date().toISOString(),
        platformStats: stats,
        userSummary: {
          totalUsers: users.length,
          activeUsers: users.filter((u) => u.status === "active").length,
          averageLevel: users.length > 0 ? Math.round(users.reduce((sum, u) => sum + u.level, 0) / users.length) : 0,
        },
        missionSummary: {
          totalMissions: missions.length,
          pendingApproval: missions.filter((m) => m.status === "pending").length,
          totalSubmissions: missions.reduce((sum, m) => sum + (m.submissions || 0), 0),
        },
      }

      const dataStr = JSON.stringify(reportData, null, 2)
      const dataBlob = new Blob([dataStr], { type: "application/json" })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement("a")
      link.href = url
      link.download = `ecotrack-admin-report-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "Report Exported",
        description: "Admin report has been downloaded successfully",
      })
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export admin report",
        variant: "destructive",
      })
    } finally {
      setActionLoading(null)
    }
  }

  const handleUserAction = async (userId: string, action: "view" | "edit" | "deactivate") => {
    setActionLoading(`user-${userId}-${action}`)
    try {
      // In a real implementation, these would be actual API calls
      switch (action) {
        case "view":
          toast({
            title: "User Details",
            description: "User details would be displayed in a modal",
          })
          break
        case "edit":
          toast({
            title: "Edit User",
            description: "Edit user form would be displayed",
          })
          break
        case "deactivate":
          toast({
            title: "User Deactivated",
            description: "User account has been deactivated",
          })
          break
      }
    } catch (error) {
      toast({
        title: "Action Failed",
        description: `Failed to ${action} user`,
        variant: "destructive",
      })
    } finally {
      setActionLoading(null)
    }
  }

  const handleMissionAction = async (missionId: string, action: "approve" | "edit" | "reject") => {
    setActionLoading(`mission-${missionId}-${action}`)
    try {
      // In a real implementation, these would be actual API calls
      switch (action) {
        case "approve":
          setMissions((prev) => prev.map((m) => (m.id === missionId ? { ...m, status: "approved" } : m)))
          toast({
            title: "Mission Approved",
            description: "Mission has been approved and is now live",
          })
          break
        case "edit":
          toast({
            title: "Edit Mission",
            description: "Edit mission form would be displayed",
          })
          break
        case "reject":
          setMissions((prev) => prev.map((m) => (m.id === missionId ? { ...m, status: "rejected" } : m)))
          toast({
            title: "Mission Rejected",
            description: "Mission has been rejected",
          })
          break
      }
    } catch (error) {
      toast({
        title: "Action Failed",
        description: `Failed to ${action} mission`,
        variant: "destructive",
      })
    } finally {
      setActionLoading(null)
    }
  }

  // Check if user is admin
  if (!user || (!user.email?.includes("admin") && !user.name?.toLowerCase().includes("admin"))) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <CardTitle className="font-heading">Access Denied</CardTitle>
            <CardDescription>You don't have permission to access the admin dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Go to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-emerald-600" />
          <p className="text-emerald-700">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-emerald-900">Admin Dashboard</h1>
              <p className="text-emerald-700">Manage your EcoTrack platform</p>
            </div>
          </div>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={handleExportReport}
            disabled={actionLoading === "export"}
          >
            {actionLoading === "export" ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Export Report
          </Button>
        </div>

        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-900">{stats.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-emerald-600">Platform registered users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-900">{stats.activeUsers.toLocaleString()}</div>
                <p className="text-xs text-emerald-600">Recently active users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Missions Completed</CardTitle>
                <Target className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-900">{stats.completedMissions.toLocaleString()}</div>
                <p className="text-xs text-emerald-600">Total mission completions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Missions</CardTitle>
                <BookOpen className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-900">{stats.totalMissions}</div>
                <p className="text-xs text-emerald-600">Available eco-missions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Carbon Saved (tons)</CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-900">{stats.carbonSaved}</div>
                <p className="text-xs text-emerald-600">Community impact</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
                <AlertCircle className="h-4 w-4 text-amber-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-600">{stats.pendingReports}</div>
                <p className="text-xs text-amber-600">Requires attention</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Management Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="missions">Mission Management</TabsTrigger>
            <TabsTrigger value="content">Content Moderation</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* User Management */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage user accounts and activity</CardDescription>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users
                    .filter(
                      (user) =>
                        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        user.email.toLowerCase().includes(searchTerm.toLowerCase()),
                    )
                    .map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            <span className="text-emerald-600 font-semibold">{user.name.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                            <p className="text-xs text-gray-500">
                              Joined: {new Date(user.joinDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="default">Level {user.level}</Badge>
                          <Badge variant="secondary">{user.points} pts</Badge>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUserAction(user.id, "view")}
                              disabled={actionLoading === `user-${user.id}-view`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUserAction(user.id, "edit")}
                              disabled={actionLoading === `user-${user.id}-edit`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mission Management */}
          <TabsContent value="missions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mission Management</CardTitle>
                <CardDescription>Review and manage eco-missions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {missions.map((mission) => (
                    <div key={mission.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-medium">{mission.title}</h3>
                        <p className="text-sm text-gray-600">Category: {mission.category}</p>
                        <p className="text-xs text-gray-500">
                          Created: {new Date(mission.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={mission.status === "approved" ? "default" : "secondary"}>
                          {mission.status}
                        </Badge>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleMissionAction(mission.id, "approve")}
                            disabled={
                              actionLoading === `mission-${mission.id}-approve` || mission.status === "approved"
                            }
                          >
                            {actionLoading === `mission-${mission.id}-approve` ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMissionAction(mission.id, "edit")}
                            disabled={actionLoading === `mission-${mission.id}-edit`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleMissionAction(mission.id, "reject")}
                            disabled={actionLoading === `mission-${mission.id}-reject`}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Moderation */}
          <TabsContent value="content" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Content Moderation</CardTitle>
                <CardDescription>Review reported content and community posts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-heading text-lg mb-2">No Reports</h3>
                  <p className="text-muted-foreground">No content reports to review at this time</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Platform Analytics</CardTitle>
                <CardDescription>Detailed insights and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                {stats && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold">User Engagement</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Total Users</span>
                          <span className="text-sm font-medium">{stats.totalUsers.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Active Users</span>
                          <span className="text-sm font-medium">{stats.activeUsers.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Mission Completion Rate</span>
                          <span className="text-sm font-medium">
                            {stats.totalMissions > 0
                              ? Math.round((stats.completedMissions / stats.totalMissions) * 100)
                              : 0}
                            %
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="font-semibold">Environmental Impact</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Total CO2 Reduced</span>
                          <span className="text-sm font-medium">{stats.carbonSaved} tons</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Trees Equivalent</span>
                          <span className="text-sm font-medium">{Math.round(stats.carbonSaved * 25)} trees</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Total Missions</span>
                          <span className="text-sm font-medium">{stats.totalMissions}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
