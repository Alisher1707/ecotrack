const express = require("express")
const Mission = require("../models/Mission")
const User = require("../models/User")
const { auth, adminAuth } = require("../middleware/auth")
const GamificationService = require("../services/gamificationService")

const router = express.Router()

// Get all available missions
router.get("/", auth, async (req, res) => {
  try {
    const { category, difficulty, page = 1, limit = 10, search } = req.query

    const query = { isActive: true }

    // Add filters
    if (category) query.category = category
    if (difficulty) query.difficulty = difficulty
    if (search) {
      query.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    const missions = await Mission.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("createdBy", "username")

    const total = await Mission.countDocuments(query)

    // Check which missions user has active or completed
    const user = await User.findById(req.user._id)
    const activeMissionIds = user.missions.active.map((m) => m.missionId.toString())
    const completedMissionIds = user.missions.completed.map((m) => m.missionId.toString())

    const missionsWithStatus = missions.map((mission) => ({
      ...mission.toObject(),
      userStatus: activeMissionIds.includes(mission._id.toString())
        ? "active"
        : completedMissionIds.includes(mission._id.toString())
          ? "completed"
          : "available",
    }))

    res.json({
      missions: missionsWithStatus,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get missions error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get mission by ID
router.get("/:id", auth, async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id).populate("createdBy", "username")

    if (!mission) {
      return res.status(404).json({ error: "Mission not found" })
    }

    // Check user's status with this mission
    const user = await User.findById(req.user._id)
    const activeMission = user.missions.active.find((m) => m.missionId.toString() === mission._id.toString())
    const completedMission = user.missions.completed.find((m) => m.missionId.toString() === mission._id.toString())

    let userStatus = "available"
    let progress = 0

    if (activeMission) {
      userStatus = "active"
      progress = activeMission.progress
    } else if (completedMission) {
      userStatus = "completed"
      progress = 100
    }

    res.json({
      ...mission.toObject(),
      userStatus,
      progress,
    })
  } catch (error) {
    console.error("Get mission error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Start a mission
router.post("/:id/start", auth, async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id)

    if (!mission) {
      return res.status(404).json({ error: "Mission not found" })
    }

    if (!mission.isActive) {
      return res.status(400).json({ error: "Mission is not active" })
    }

    const user = await User.findById(req.user._id)

    // Check if user already has this mission active or completed
    const hasActiveMission = user.missions.active.some((m) => m.missionId.toString() === mission._id.toString())
    const hasCompletedMission = user.missions.completed.some((m) => m.missionId.toString() === mission._id.toString())

    if (hasActiveMission) {
      return res.status(400).json({ error: "Mission is already active" })
    }

    if (hasCompletedMission) {
      return res.status(400).json({ error: "Mission already completed" })
    }

    // Add mission to user's active missions
    user.missions.active.push({
      missionId: mission._id,
      startedAt: new Date(),
      progress: 0,
      completed: false,
    })

    await user.save()

    // Update mission participants count
    mission.participants += 1
    await mission.save()

    // Award points for starting mission
    await GamificationService.awardPoints(user._id, 25, "mission_started")

    res.json({
      message: "Mission started successfully",
      mission: {
        ...mission.toObject(),
        userStatus: "active",
        progress: 0,
      },
      pointsEarned: 25,
    })
  } catch (error) {
    console.error("Start mission error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Update mission progress
router.put("/:id/progress", auth, async (req, res) => {
  try {
    const { progress } = req.body

    if (progress < 0 || progress > 100) {
      return res.status(400).json({ error: "Progress must be between 0 and 100" })
    }

    const mission = await Mission.findById(req.params.id)
    if (!mission) {
      return res.status(404).json({ error: "Mission not found" })
    }

    const user = await User.findById(req.user._id)
    const activeMissionIndex = user.missions.active.findIndex((m) => m.missionId.toString() === mission._id.toString())

    if (activeMissionIndex === -1) {
      return res.status(400).json({ error: "Mission is not active for this user" })
    }

    const oldProgress = user.missions.active[activeMissionIndex].progress
    user.missions.active[activeMissionIndex].progress = progress

    // Check if mission is completed
    if (progress >= 100 && oldProgress < 100) {
      // Move mission from active to completed
      const completedMission = user.missions.active[activeMissionIndex]
      user.missions.completed.push({
        missionId: mission._id,
        completedAt: new Date(),
        pointsEarned: mission.points,
      })

      user.missions.active.splice(activeMissionIndex, 1)

      // Update mission completion count
      mission.completions += 1
      await mission.save()

      // Award points and check for achievements
      await GamificationService.awardPoints(user._id, mission.points, "mission_completed")
      await GamificationService.checkAchievements(user._id)

      await user.save()

      res.json({
        message: "Mission completed successfully!",
        completed: true,
        pointsEarned: mission.points,
        mission: {
          ...mission.toObject(),
          userStatus: "completed",
          progress: 100,
        },
      })
    } else {
      await user.save()

      res.json({
        message: "Progress updated successfully",
        completed: false,
        mission: {
          ...mission.toObject(),
          userStatus: "active",
          progress,
        },
      })
    }
  } catch (error) {
    console.error("Update progress error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get user's missions
router.get("/user/my-missions", auth, async (req, res) => {
  try {
    const { status = "all" } = req.query

    const user = await User.findById(req.user._id)
      .populate("missions.active.missionId")
      .populate("missions.completed.missionId")

    let missions = []

    if (status === "active" || status === "all") {
      const activeMissions = user.missions.active.map((m) => ({
        ...m.missionId.toObject(),
        userStatus: "active",
        progress: m.progress,
        startedAt: m.startedAt,
      }))
      missions = missions.concat(activeMissions)
    }

    if (status === "completed" || status === "all") {
      const completedMissions = user.missions.completed.map((m) => ({
        ...m.missionId.toObject(),
        userStatus: "completed",
        progress: 100,
        completedAt: m.completedAt,
        pointsEarned: m.pointsEarned,
      }))
      missions = missions.concat(completedMissions)
    }

    res.json({ missions })
  } catch (error) {
    console.error("Get user missions error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get gamification data
router.get("/user/gamification", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)

    const gamificationData = {
      points: user.gamification.points,
      level: user.gamification.level,
      xp: user.gamification.xp,
      streak: user.gamification.streak,
      achievements: user.gamification.achievements,
      lastActivity: user.gamification.lastActivity,
      nextLevelXP: (user.gamification.level + 1) * 1000,
      progressToNextLevel: (user.gamification.xp % 1000) / 1000,
    }

    res.json(gamificationData)
  } catch (error) {
    console.error("Get gamification error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get leaderboard
router.get("/user/leaderboard", auth, async (req, res) => {
  try {
    const { type = "points", period = "all" } = req.query

    const matchStage = {}

    // Add time filter for period
    if (period !== "all") {
      let startDate
      switch (period) {
        case "week":
          startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          break
        case "month":
          startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          break
        case "year":
          startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
          break
      }
      if (startDate) {
        matchStage.updatedAt = { $gte: startDate }
      }
    }

    const sortField = type === "level" ? "gamification.level" : "gamification.points"

    const leaderboard = await User.find({
      ...matchStage,
      "preferences.privacy": "public",
      isActive: true,
    })
      .select("username profile.firstName profile.lastName profile.avatar gamification")
      .sort({ [sortField]: -1, "gamification.xp": -1 })
      .limit(50)

    // Add rank and check if current user is in leaderboard
    const leaderboardWithRank = leaderboard.map((user, index) => ({
      rank: index + 1,
      id: user._id,
      username: user.username,
      name: `${user.profile.firstName} ${user.profile.lastName}`.trim() || user.username,
      avatar: user.profile.avatar,
      points: user.gamification.points,
      level: user.gamification.level,
      xp: user.gamification.xp,
      isCurrentUser: user._id.toString() === req.user._id.toString(),
    }))

    // Find current user's rank if not in top 50
    let currentUserRank = null
    const currentUserInTop50 = leaderboardWithRank.find((u) => u.isCurrentUser)

    if (!currentUserInTop50) {
      const currentUserPosition = await User.countDocuments({
        [sortField]: { $gt: req.user.gamification[type === "level" ? "level" : "points"] },
        "preferences.privacy": "public",
        isActive: true,
      })
      currentUserRank = currentUserPosition + 1
    }

    res.json({
      leaderboard: leaderboardWithRank,
      currentUserRank: currentUserInTop50 ? currentUserInTop50.rank : currentUserRank,
    })
  } catch (error) {
    console.error("Get leaderboard error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Create mission (admin only)
router.post("/", adminAuth, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      points,
      duration,
      requirements,
      carbonImpact,
      icon,
      image,
      tags,
    } = req.body

    const mission = new Mission({
      title,
      description,
      category,
      difficulty,
      points,
      duration,
      requirements,
      carbonImpact,
      icon,
      image,
      tags,
      createdBy: req.user._id,
    })

    await mission.save()

    res.status(201).json({
      message: "Mission created successfully",
      mission,
    })
  } catch (error) {
    console.error("Create mission error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

module.exports = router
