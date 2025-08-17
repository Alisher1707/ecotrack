const User = require("../models/User")
const jwt = require("jsonwebtoken")

class AuthController {
  // Generate JWT token
  static generateToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    })
  }

  // Format user response (remove sensitive data)
  static formatUserResponse(user) {
    return {
      id: user._id,
      username: user.username,
      email: user.email,
      profile: user.profile,
      gamification: user.gamification,
      preferences: user.preferences,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }

  // Check if user exists
  static async userExists(email, username) {
    return await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    })
  }

  // Update user activity
  static async updateLastActivity(userId) {
    await User.findByIdAndUpdate(userId, {
      "gamification.lastActivity": new Date(),
    })
  }

  // Add achievement to user
  static async addAchievement(userId, achievement) {
    const user = await User.findById(userId)
    if (user) {
      const existingAchievement = user.gamification.achievements.find((ach) => ach.id === achievement.id)

      if (!existingAchievement) {
        user.gamification.achievements.push({
          ...achievement,
          unlockedAt: new Date(),
        })
        await user.save()
      }
    }
  }

  // Calculate and update user streak
  static async updateStreak(userId) {
    const user = await User.findById(userId)
    if (user) {
      const lastActivity = user.gamification.lastActivity
      const now = new Date()
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)

      if (lastActivity && lastActivity > oneDayAgo) {
        // User was active within the last day, maintain or increase streak
        const daysDiff = Math.floor((now - lastActivity) / (24 * 60 * 60 * 1000))
        if (daysDiff === 1) {
          user.gamification.streak += 1
        }
      } else {
        // Reset streak if user was inactive for more than a day
        user.gamification.streak = 1
      }

      user.gamification.lastActivity = now
      await user.save()
      return user.gamification.streak
    }
  }
}

module.exports = AuthController
