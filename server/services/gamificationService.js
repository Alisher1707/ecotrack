const User = require("../models/User")

class GamificationService {
  static ACHIEVEMENTS = {
    first_mission: {
      id: "first_mission",
      name: "Getting Started",
      description: "Complete your first eco-mission",
      icon: "🌱",
      points: 100,
    },
    mission_streak_7: {
      id: "mission_streak_7",
      name: "Week Warrior",
      description: "Complete missions for 7 days in a row",
      icon: "🔥",
      points: 200,
    },
    carbon_calculator: {
      id: "carbon_calculator",
      name: "Carbon Conscious",
      description: "Use the carbon footprint calculator 5 times",
      icon: "📊",
      points: 150,
    },
    eco_champion: {
      id: "eco_champion",
      name: "Eco Champion",
      description: "Complete 10 missions",
      icon: "🏆",
      points: 500,
    },
    level_5: {
      id: "level_5",
      name: "Rising Star",
      description: "Reach level 5",
      icon: "⭐",
      points: 300,
    },
    level_10: {
      id: "level_10",
      name: "Eco Expert",
      description: "Reach level 10",
      icon: "🌟",
      points: 500,
    },
    social_sharer: {
      id: "social_sharer",
      name: "Eco Influencer",
      description: "Share your achievements 5 times",
      icon: "📢",
      points: 200,
    },
    carbon_reducer: {
      id: "carbon_reducer",
      name: "Carbon Reducer",
      description: "Reduce your carbon footprint by 20%",
      icon: "📉",
      points: 400,
    },
  }

  static async awardPoints(userId, points, reason = "general") {
    try {
      const user = await User.findById(userId)
      if (!user) return null

      const oldLevel = user.gamification.level
      user.addPoints(points)

      // Update streak if it's a daily activity
      if (reason.includes("mission") || reason.includes("calculator")) {
        await this.updateStreak(userId)
      }

      await user.save()

      // Check if user leveled up
      const newLevel = user.gamification.level
      if (newLevel > oldLevel) {
        await this.checkLevelAchievements(userId, newLevel)
      }

      return {
        pointsAwarded: points,
        totalPoints: user.gamification.points,
        leveledUp: newLevel > oldLevel,
        newLevel: newLevel,
      }
    } catch (error) {
      console.error("Award points error:", error)
      return null
    }
  }

  static async updateStreak(userId) {
    try {
      const user = await User.findById(userId)
      if (!user) return 0

      const now = new Date()
      const lastActivity = user.gamification.lastActivity

      if (lastActivity) {
        // Compare dates by day, not by hours
        const lastDate = new Date(lastActivity.getFullYear(), lastActivity.getMonth(), lastActivity.getDate())
        const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const daysDiff = Math.floor((todayDate - lastDate) / (24 * 60 * 60 * 1000))

        if (daysDiff === 1) {
          // Consecutive day
          user.gamification.streak += 1
        } else if (daysDiff > 1) {
          // Streak broken
          user.gamification.streak = 1
        }
        // If daysDiff === 0, it's the same day, don't change streak
      } else {
        // First activity
        user.gamification.streak = 1
      }

      user.gamification.lastActivity = now
      await user.save()

      // Check streak achievements
      if (user.gamification.streak === 7) {
        await this.unlockAchievement(userId, "mission_streak_7")
      }

      return user.gamification.streak
    } catch (error) {
      console.error("Update streak error:", error)
      return 0
    }
  }

  static async checkAchievements(userId) {
    try {
      const user = await User.findById(userId)
      if (!user) return

      // Check mission-based achievements
      const completedMissionsCount = user.missions.completed.length

      if (completedMissionsCount === 1) {
        await this.unlockAchievement(userId, "first_mission")
      }

      if (completedMissionsCount === 10) {
        await this.unlockAchievement(userId, "eco_champion")
      }

      // Check other achievements based on user data
      // This would be expanded based on specific achievement criteria

      return true
    } catch (error) {
      console.error("Check achievements error:", error)
      return false
    }
  }

  static async checkLevelAchievements(userId, level) {
    try {
      if (level === 5) {
        await this.unlockAchievement(userId, "level_5")
      }

      if (level === 10) {
        await this.unlockAchievement(userId, "level_10")
      }

      return true
    } catch (error) {
      console.error("Check level achievements error:", error)
      return false
    }
  }

  static async unlockAchievement(userId, achievementId) {
    try {
      const user = await User.findById(userId)
      if (!user) return false

      const achievement = this.ACHIEVEMENTS[achievementId]
      if (!achievement) return false

      // Check if user already has this achievement
      const hasAchievement = user.gamification.achievements.some((ach) => ach.id === achievementId)
      if (hasAchievement) return false

      // Add achievement to user
      user.gamification.achievements.push({
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon,
        unlockedAt: new Date(),
      })

      // Award achievement points
      user.addPoints(achievement.points)

      await user.save()

      return {
        achievement,
        pointsAwarded: achievement.points,
      }
    } catch (error) {
      console.error("Unlock achievement error:", error)
      return false
    }
  }

  static async getUserStats(userId) {
    try {
      const user = await User.findById(userId)
      if (!user) return null

      return {
        points: user.gamification.points,
        level: user.gamification.level,
        xp: user.gamification.xp,
        streak: user.gamification.streak,
        achievements: user.gamification.achievements,
        activeMissions: user.missions.active.length,
        completedMissions: user.missions.completed.length,
        totalCarbonSaved: 0, // This would be calculated based on actual mission data
        lastActivity: user.gamification.lastActivity,
        nextLevelXP: (user.gamification.level + 1) * 1000,
        progressToNextLevel: (user.gamification.xp % 1000) / 1000,
      }
    } catch (error) {
      console.error("Get user stats error:", error)
      return null
    }
  }
}

module.exports = GamificationService
