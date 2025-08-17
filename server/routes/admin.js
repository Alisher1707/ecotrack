const express = require("express")
const User = require("../models/User")
const Mission = require("../models/Mission")
const Post = require("../models/Post")
const Article = require("../models/Article")
const CarbonFootprint = require("../models/CarbonFootprint")
const { adminAuth } = require("../middleware/auth")

const router = express.Router()

// Get platform analytics
router.get("/analytics", adminAuth, async (req, res) => {
  try {
    const { period = "30days" } = req.query

    let startDate
    switch (period) {
      case "7days":
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case "30days":
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "90days":
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      case "1year":
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    // User statistics
    const totalUsers = await User.countDocuments({ isActive: true })
    const newUsers = await User.countDocuments({
      isActive: true,
      createdAt: { $gte: startDate },
    })
    const activeUsers = await User.countDocuments({
      isActive: true,
      "gamification.lastActivity": { $gte: startDate },
    })

    // Mission statistics
    const totalMissions = await Mission.countDocuments({ isActive: true })
    const completedMissions = await Mission.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, totalCompletions: { $sum: "$completions" } } },
    ])

    // Content statistics
    const totalPosts = await Post.countDocuments({ isActive: true })
    const newPosts = await Post.countDocuments({
      isActive: true,
      createdAt: { $gte: startDate },
    })
    const reportedPosts = await Post.countDocuments({ isReported: true })

    // Carbon footprint statistics
    const totalCalculations = await CarbonFootprint.countDocuments()
    const newCalculations = await CarbonFootprint.countDocuments({
      createdAt: { $gte: startDate },
    })

    // Average carbon footprint
    const avgCarbonFootprint = await CarbonFootprint.aggregate([
      { $group: { _id: null, avgEmissions: { $avg: "$totalEmissions" } } },
    ])

    // Top performing missions
    const topMissions = await Mission.find({ isActive: true })
      .sort({ completions: -1 })
      .limit(5)
      .select("title completions participants")

    // User engagement trends
    const userEngagement = await User.aggregate([
      {
        $match: {
          isActive: true,
          "gamification.lastActivity": { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$gamification.lastActivity",
            },
          },
          activeUsers: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    res.json({
      users: {
        total: totalUsers,
        new: newUsers,
        active: activeUsers,
        growthRate: totalUsers > 0 ? ((newUsers / totalUsers) * 100).toFixed(2) : 0,
      },
      missions: {
        total: totalMissions,
        completions: completedMissions[0]?.totalCompletions || 0,
        topPerforming: topMissions,
      },
      content: {
        totalPosts,
        newPosts,
        reportedPosts,
        moderationQueue: reportedPosts,
      },
      carbonFootprint: {
        totalCalculations,
        newCalculations,
        averageEmissions: avgCarbonFootprint[0]?.avgEmissions || 0,
      },
      engagement: {
        trends: userEngagement,
        period,
      },
    })
  } catch (error) {
    console.error("Get analytics error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get all users with pagination and filters
router.get("/users", adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status, sortBy = "createdAt", sortOrder = "desc" } = req.query

    const query = {}

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { "profile.firstName": { $regex: search, $options: "i" } },
        { "profile.lastName": { $regex: search, $options: "i" } },
      ]
    }

    if (status) {
      query.isActive = status === "active"
    }

    const sortOptions = {}
    sortOptions[sortBy] = sortOrder === "desc" ? -1 : 1

    const users = await User.find(query)
      .select("-password")
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await User.countDocuments(query)

    const usersWithStats = users.map((user) => ({
      ...user.toObject(),
      stats: {
        activeMissions: user.missions.active.length,
        completedMissions: user.missions.completed.length,
        totalPoints: user.gamification.points,
        level: user.gamification.level,
        lastActivity: user.gamification.lastActivity,
      },
    }))

    res.json({
      users: usersWithStats,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get users error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get user details
router.get("/users/:id", adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("missions.active.missionId")
      .populate("missions.completed.missionId")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Get user's posts count
    const postsCount = await Post.countDocuments({ author: user._id })

    // Get user's carbon footprint history
    const carbonHistory = await CarbonFootprint.find({ userId: user._id }).sort({ date: -1 }).limit(10)

    res.json({
      user: user.toObject(),
      stats: {
        postsCount,
        carbonCalculations: carbonHistory.length,
        recentCarbonHistory: carbonHistory,
      },
    })
  } catch (error) {
    console.error("Get user details error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Update user status
router.put("/users/:id/status", adminAuth, async (req, res) => {
  try {
    const { isActive, isAdmin } = req.body

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    if (isActive !== undefined) user.isActive = isActive
    if (isAdmin !== undefined) user.isAdmin = isAdmin

    await user.save()

    res.json({
      message: "User status updated successfully",
      user: {
        id: user._id,
        username: user.username,
        isActive: user.isActive,
        isAdmin: user.isAdmin,
      },
    })
  } catch (error) {
    console.error("Update user status error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get all missions for admin management
router.get("/missions", adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, category, status, sortBy = "createdAt" } = req.query

    const query = {}
    if (category) query.category = category
    if (status) query.isActive = status === "active"

    const missions = await Mission.find(query)
      .populate("createdBy", "username")
      .sort({ [sortBy]: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Mission.countDocuments(query)

    res.json({
      missions,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get admin missions error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Update mission status
router.put("/missions/:id/status", adminAuth, async (req, res) => {
  try {
    const { isActive } = req.body

    const mission = await Mission.findById(req.params.id)

    if (!mission) {
      return res.status(404).json({ error: "Mission not found" })
    }

    mission.isActive = isActive
    await mission.save()

    res.json({
      message: "Mission status updated successfully",
      mission: {
        id: mission._id,
        title: mission.title,
        isActive: mission.isActive,
      },
    })
  } catch (error) {
    console.error("Update mission status error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get reported content for moderation
router.get("/moderation/posts", adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status = "reported" } = req.query

    const query = {}
    if (status === "reported") {
      query.isReported = true
    } else if (status === "all") {
      // Show all posts
    }

    const posts = await Post.find(query)
      .populate("author", "username profile.firstName profile.lastName")
      .sort({ reportCount: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Post.countDocuments(query)

    res.json({
      posts,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get moderation posts error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Moderate post (approve/remove)
router.put("/moderation/posts/:id", adminAuth, async (req, res) => {
  try {
    const { action, reason } = req.body // action: 'approve' or 'remove'

    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ error: "Post not found" })
    }

    if (action === "approve") {
      post.isReported = false
      post.reportCount = 0
    } else if (action === "remove") {
      post.isActive = false
    }

    await post.save()

    res.json({
      message: `Post ${action}d successfully`,
      post: {
        id: post._id,
        isActive: post.isActive,
        isReported: post.isReported,
      },
    })
  } catch (error) {
    console.error("Moderate post error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get platform statistics summary
router.get("/stats/summary", adminAuth, async (req, res) => {
  try {
    const today = new Date()
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

    // Daily stats
    const dailyStats = {
      newUsers: await User.countDocuments({
        createdAt: { $gte: yesterday },
        isActive: true,
      }),
      newPosts: await Post.countDocuments({
        createdAt: { $gte: yesterday },
        isActive: true,
      }),
      carbonCalculations: await CarbonFootprint.countDocuments({
        createdAt: { $gte: yesterday },
      }),
      missionCompletions: await User.aggregate([
        {
          $match: {
            "missions.completed.completedAt": { $gte: yesterday },
          },
        },
        {
          $unwind: "$missions.completed",
        },
        {
          $match: {
            "missions.completed.completedAt": { $gte: yesterday },
          },
        },
        {
          $count: "completions",
        },
      ]),
    }

    // Weekly trends
    const weeklyTrends = {
      userGrowth: await User.countDocuments({
        createdAt: { $gte: lastWeek },
        isActive: true,
      }),
      contentGrowth: await Post.countDocuments({
        createdAt: { $gte: lastWeek },
        isActive: true,
      }),
      engagementGrowth: await User.countDocuments({
        "gamification.lastActivity": { $gte: lastWeek },
        isActive: true,
      }),
    }

    // System health
    const systemHealth = {
      totalUsers: await User.countDocuments({ isActive: true }),
      totalMissions: await Mission.countDocuments({ isActive: true }),
      totalPosts: await Post.countDocuments({ isActive: true }),
      reportedContent: await Post.countDocuments({ isReported: true }),
      inactiveUsers: await User.countDocuments({ isActive: false }),
    }

    res.json({
      dailyStats: {
        ...dailyStats,
        missionCompletions: dailyStats.missionCompletions[0]?.completions || 0,
      },
      weeklyTrends,
      systemHealth,
      lastUpdated: new Date(),
    })
  } catch (error) {
    console.error("Get stats summary error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Export platform data
router.get("/export", adminAuth, async (req, res) => {
  try {
    const { type = "users", format = "json" } = req.query

    let data = []

    switch (type) {
      case "users":
        data = await User.find({ isActive: true }).select("-password").lean()
        break
      case "missions":
        data = await Mission.find({ isActive: true }).populate("createdBy", "username").lean()
        break
      case "posts":
        data = await Post.find({ isActive: true }).populate("author", "username").lean()
        break
      case "carbon":
        data = await CarbonFootprint.find().populate("userId", "username").lean()
        break
      default:
        return res.status(400).json({ error: "Invalid export type" })
    }

    if (format === "csv") {
      // Convert to CSV format
      const csv = convertToCSV(data)
      res.setHeader("Content-Type", "text/csv")
      res.setHeader("Content-Disposition", `attachment; filename="${type}_export.csv"`)
      res.send(csv)
    } else {
      // JSON format
      res.setHeader("Content-Type", "application/json")
      res.setHeader("Content-Disposition", `attachment; filename="${type}_export.json"`)
      res.json({
        exportType: type,
        exportDate: new Date(),
        recordCount: data.length,
        data,
      })
    }
  } catch (error) {
    console.error("Export data error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Helper function to convert JSON to CSV
function convertToCSV(data) {
  if (!data.length) return ""

  const headers = Object.keys(data[0])
  const csvHeaders = headers.join(",")

  const csvRows = data.map((row) => {
    return headers
      .map((header) => {
        const value = row[header]
        return typeof value === "object" ? JSON.stringify(value) : value
      })
      .join(",")
  })

  return [csvHeaders, ...csvRows].join("\n")
}

// Get system health status
router.get("/health", adminAuth, async (req, res) => {
  try {
    const dbStatus = await checkDatabaseHealth()
    const serverStatus = getServerHealth()

    res.json({
      status: "healthy",
      timestamp: new Date(),
      database: dbStatus,
      server: serverStatus,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    })
  } catch (error) {
    console.error("Health check error:", error)
    res.status(500).json({
      status: "unhealthy",
      error: error.message,
      timestamp: new Date(),
    })
  }
})

async function checkDatabaseHealth() {
  try {
    const userCount = await User.countDocuments()
    return {
      status: "connected",
      collections: {
        users: userCount,
        missions: await Mission.countDocuments(),
        posts: await Post.countDocuments(),
        articles: await Article.countDocuments(),
      },
    }
  } catch (error) {
    return {
      status: "error",
      error: error.message,
    }
  }
}

function getServerHealth() {
  return {
    status: "running",
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
    pid: process.pid,
  }
}

module.exports = router
