const express = require("express")
const CarbonFootprint = require("../models/CarbonFootprint")
const User = require("../models/User")
const { auth } = require("../middleware/auth")
const CarbonCalculator = require("../utils/carbonCalculator")

const router = express.Router()

// Calculate carbon footprint
router.post("/calculate", auth, async (req, res) => {
  try {
    const { transport, food, energy } = req.body

    // Validate input data
    if (!transport || !food || !energy) {
      return res.status(400).json({ error: "Transport, food, and energy data are required" })
    }

    // Calculate emissions for each category
    const transportEmissions = CarbonCalculator.calculateTransportEmissions(transport)
    const foodEmissions = CarbonCalculator.calculateFoodEmissions(food)
    const energyEmissions = CarbonCalculator.calculateEnergyEmissions(energy)

    const totalEmissions = transportEmissions.total + foodEmissions.total + energyEmissions.total

    // Generate recommendations
    const recommendations = CarbonCalculator.generateRecommendations({
      transport: transportEmissions,
      food: foodEmissions,
      energy: energyEmissions,
    })

    // Get comparison data
    const comparisonData = await CarbonCalculator.getComparisonData(totalEmissions)

    // Create carbon footprint record
    const carbonFootprint = new CarbonFootprint({
      userId: req.user._id,
      transport: transportEmissions,
      food: foodEmissions,
      energy: energyEmissions,
      totalEmissions,
      comparisonData,
      recommendations,
    })

    await carbonFootprint.save()

    // Update user's carbon footprint data
    const user = await User.findById(req.user._id)
    user.carbonFootprint.totalEmissions = totalEmissions
    user.carbonFootprint.lastCalculation = new Date()
    user.carbonFootprint.history.push({
      date: new Date(),
      transport: transportEmissions.total,
      food: foodEmissions.total,
      energy: energyEmissions.total,
      total: totalEmissions,
    })

    // Keep only last 12 months of history
    if (user.carbonFootprint.history.length > 12) {
      user.carbonFootprint.history = user.carbonFootprint.history.slice(-12)
    }

    await user.save()

    // Award points for calculation
    user.addPoints(50)
    await user.save()

    res.json({
      message: "Carbon footprint calculated successfully",
      data: {
        transport: transportEmissions,
        food: foodEmissions,
        energy: energyEmissions,
        totalEmissions,
        comparisonData,
        recommendations,
        pointsEarned: 50,
      },
    })
  } catch (error) {
    console.error("Carbon calculation error:", error)
    res.status(500).json({ error: "Server error during calculation" })
  }
})

// Get user's carbon footprint history
router.get("/history", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate } = req.query

    const query = { userId: req.user._id }

    // Add date range filter if provided
    if (startDate || endDate) {
      query.date = {}
      if (startDate) query.date.$gte = new Date(startDate)
      if (endDate) query.date.$lte = new Date(endDate)
    }

    const carbonFootprints = await CarbonFootprint.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await CarbonFootprint.countDocuments(query)

    res.json({
      data: carbonFootprints,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get history error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get carbon footprint statistics
router.get("/stats", auth, async (req, res) => {
  try {
    const userId = req.user._id

    // Get user's latest carbon footprint
    const latestFootprint = await CarbonFootprint.findOne({ userId }).sort({ date: -1 })

    if (!latestFootprint) {
      return res.status(404).json({ error: "No carbon footprint data found" })
    }

    // Calculate monthly average
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const monthlyFootprints = await CarbonFootprint.find({
      userId,
      date: { $gte: thirtyDaysAgo },
    })

    const monthlyAverage =
      monthlyFootprints.length > 0
        ? monthlyFootprints.reduce((sum, fp) => sum + fp.totalEmissions, 0) / monthlyFootprints.length
        : 0

    // Calculate yearly total
    const oneYearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
    const yearlyFootprints = await CarbonFootprint.find({
      userId,
      date: { $gte: oneYearAgo },
    })

    const yearlyTotal = yearlyFootprints.reduce((sum, fp) => sum + fp.totalEmissions, 0)

    // Get category breakdown for latest calculation
    const categoryBreakdown = {
      transport: latestFootprint.transport.total,
      food: latestFootprint.food.total,
      energy: latestFootprint.energy.total,
    }

    // Calculate trends (compare with previous month)
    const twoMonthsAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)
    const previousMonthFootprints = await CarbonFootprint.find({
      userId,
      date: { $gte: twoMonthsAgo, $lt: thirtyDaysAgo },
    })

    const previousMonthAverage =
      previousMonthFootprints.length > 0
        ? previousMonthFootprints.reduce((sum, fp) => sum + fp.totalEmissions, 0) / previousMonthFootprints.length
        : 0

    const trend = previousMonthAverage > 0 ? ((monthlyAverage - previousMonthAverage) / previousMonthAverage) * 100 : 0

    res.json({
      current: latestFootprint.totalEmissions,
      monthlyAverage,
      yearlyTotal,
      categoryBreakdown,
      trend: {
        percentage: trend,
        direction: trend > 0 ? "increase" : trend < 0 ? "decrease" : "stable",
      },
      comparisonData: latestFootprint.comparisonData,
      lastCalculation: latestFootprint.date,
    })
  } catch (error) {
    console.error("Get stats error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get carbon footprint trends
router.get("/trends", auth, async (req, res) => {
  try {
    const { period = "6months" } = req.query
    const userId = req.user._id

    let startDate
    switch (period) {
      case "1month":
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "3months":
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      case "6months":
        startDate = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
        break
      case "1year":
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
    }

    const footprints = await CarbonFootprint.find({
      userId,
      date: { $gte: startDate },
    }).sort({ date: 1 })

    // Group by month
    const monthlyData = {}
    footprints.forEach((fp) => {
      const monthKey = fp.date.toISOString().substring(0, 7) // YYYY-MM
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          transport: [],
          food: [],
          energy: [],
          total: [],
        }
      }
      monthlyData[monthKey].transport.push(fp.transport.total)
      monthlyData[monthKey].food.push(fp.food.total)
      monthlyData[monthKey].energy.push(fp.energy.total)
      monthlyData[monthKey].total.push(fp.totalEmissions)
    })

    // Calculate averages for each month
    const trends = Object.values(monthlyData).map((month) => ({
      month: month.month,
      transport: month.transport.reduce((a, b) => a + b, 0) / month.transport.length,
      food: month.food.reduce((a, b) => a + b, 0) / month.food.length,
      energy: month.energy.reduce((a, b) => a + b, 0) / month.energy.length,
      total: month.total.reduce((a, b) => a + b, 0) / month.total.length,
    }))

    res.json({ trends })
  } catch (error) {
    console.error("Get trends error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get leaderboard (anonymous)
router.get("/leaderboard", auth, async (req, res) => {
  try {
    const { period = "month" } = req.query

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
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    // Aggregate user averages for the period
    const leaderboard = await CarbonFootprint.aggregate([
      {
        $match: {
          date: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: "$userId",
          averageEmissions: { $avg: "$totalEmissions" },
          calculationCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },
      {
        $match: {
          "user.preferences.privacy": { $in: ["public"] },
        },
      },
      {
        $project: {
          username: "$user.username",
          averageEmissions: 1,
          calculationCount: 1,
          isCurrentUser: { $eq: ["$_id", req.user._id] },
        },
      },
      {
        $sort: { averageEmissions: 1 },
      },
      {
        $limit: 50,
      },
    ])

    res.json({ leaderboard })
  } catch (error) {
    console.error("Get leaderboard error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

module.exports = router
