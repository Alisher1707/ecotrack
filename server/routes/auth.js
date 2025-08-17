const express = require("express")
const jwt = require("jsonwebtoken")
const User = require("../models/User")
const { auth } = require("../middleware/auth")
const rateLimit = require("express-rate-limit")

const router = express.Router()

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { error: "Too many authentication attempts, please try again later." },
})

// Register new user
router.post("/register", authLimiter, async (req, res) => {
  try {
    const { name, username, email, password, firstName, lastName } = req.body

    // Use name as username if username not provided
    const usernameToUse = username || name

    // Validation
    if (!usernameToUse || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long" })
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: usernameToUse }],
    })

    if (existingUser) {
      return res.status(400).json({ error: "User with this email or name already exists" })
    }

    // Create new user
    const user = new User({
      username: usernameToUse,
      email: email.toLowerCase(),
      password,
      profile: {
        firstName: firstName || usernameToUse,
        lastName: lastName || "",
      },
    })

    await user.save()

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    })

    // Return user data without password
    const userResponse = {
      id: user._id,
      name: user.username, // Frontend expects 'name'
      username: user.username,
      email: user.email,
      profile: user.profile,
      gamification: user.gamification,
      preferences: user.preferences,
      points: user.gamification.points,
      level: user.gamification.level,
      streak: user.gamification.streak,
      achievements: user.gamification.achievements,
      activeMissions: user.missions.active.map(m => m.missionId),
      carbonFootprint: user.carbonFootprint.totalEmissions,
    }

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: userResponse,
    })
  } catch (error) {
    console.error("Registration error:", error)
    res.status(500).json({ error: "Server error during registration" })
  }
})

// Login user
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() })

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ error: "Account is deactivated" })
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" })
    }

    // Update last activity
    user.gamification.lastActivity = new Date()
    await user.save()

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    })

    // Return user data without password
    const userResponse = {
      id: user._id,
      name: user.username, // Frontend expects 'name'
      username: user.username,
      email: user.email,
      profile: user.profile,
      gamification: user.gamification,
      preferences: user.preferences,
      isAdmin: user.isAdmin,
      points: user.gamification.points,
      level: user.gamification.level,
      streak: user.gamification.streak,
      achievements: user.gamification.achievements,
      activeMissions: user.missions.active.map(m => m.missionId),
      carbonFootprint: user.carbonFootprint.totalEmissions,
    }

    res.json({
      message: "Login successful",
      token,
      user: userResponse,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Server error during login" })
  }
})

// Get current user profile
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    const userResponse = {
      id: user._id,
      name: user.username, // Frontend expects 'name'
      username: user.username,
      email: user.email,
      profile: user.profile,
      gamification: user.gamification,
      preferences: user.preferences,
      isAdmin: user.isAdmin,
      points: user.gamification.points,
      level: user.gamification.level,
      streak: user.gamification.streak,
      achievements: user.gamification.achievements,
      activeMissions: user.missions.active.map(m => m.missionId),
      carbonFootprint: user.carbonFootprint.totalEmissions,
    }

    res.json({ data: userResponse })
  } catch (error) {
    console.error("Get profile error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Update user profile
router.put("/profile", auth, async (req, res) => {
  try {
    const { firstName, lastName, bio, location, avatar } = req.body

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Update profile fields
    if (firstName !== undefined) user.profile.firstName = firstName
    if (lastName !== undefined) user.profile.lastName = lastName
    if (bio !== undefined) user.profile.bio = bio
    if (location !== undefined) user.profile.location = location
    if (avatar !== undefined) user.profile.avatar = avatar

    await user.save()

    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      profile: user.profile,
      gamification: user.gamification,
      preferences: user.preferences,
    }

    res.json({
      message: "Profile updated successfully",
      user: userResponse,
    })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Update user preferences
router.put("/preferences", auth, async (req, res) => {
  try {
    const { notifications, privacy, theme } = req.body

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Update preferences
    if (notifications !== undefined) user.preferences.notifications = notifications
    if (privacy !== undefined) user.preferences.privacy = privacy
    if (theme !== undefined) user.preferences.theme = theme

    await user.save()

    res.json({
      message: "Preferences updated successfully",
      preferences: user.preferences,
    })
  } catch (error) {
    console.error("Update preferences error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Change password
router.put("/change-password", auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current password and new password are required" })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters long" })
    }

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword)

    if (!isCurrentPasswordValid) {
      return res.status(401).json({ error: "Current password is incorrect" })
    }

    // Update password
    user.password = newPassword
    await user.save()

    res.json({ message: "Password changed successfully" })
  } catch (error) {
    console.error("Change password error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Delete account
router.delete("/account", auth, async (req, res) => {
  try {
    const { password } = req.body

    if (!password) {
      return res.status(400).json({ error: "Password is required to delete account" })
    }

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid password" })
    }

    // Soft delete - deactivate account
    user.isActive = false
    await user.save()

    res.json({ message: "Account deactivated successfully" })
  } catch (error) {
    console.error("Delete account error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Verify token endpoint
router.get("/verify", auth, async (req, res) => {
  try {
    res.json({
      valid: true,
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        isAdmin: req.user.isAdmin,
      },
    })
  } catch (error) {
    res.status(401).json({ valid: false, error: "Invalid token" })
  }
})

module.exports = router
