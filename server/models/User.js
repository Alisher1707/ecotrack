const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      validate: {
        validator: (email) => /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email),
        message: "Please enter a valid email",
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    profile: {
      firstName: String,
      lastName: String,
      avatar: String,
      bio: String,
      location: String,
    },
    gamification: {
      points: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      xp: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      lastActivity: Date,
      achievements: [
        {
          id: String,
          name: String,
          description: String,
          icon: String,
          unlockedAt: { type: Date, default: Date.now },
        },
      ],
    },
    carbonFootprint: {
      totalEmissions: { type: Number, default: 0 },
      monthlyEmissions: { type: Number, default: 0 },
      lastCalculation: Date,
      history: [
        {
          date: { type: Date, default: Date.now },
          transport: Number,
          food: Number,
          energy: Number,
          total: Number,
        },
      ],
    },
    missions: {
      active: [
        {
          missionId: { type: mongoose.Schema.Types.ObjectId, ref: "Mission" },
          startedAt: { type: Date, default: Date.now },
          progress: { type: Number, default: 0 },
          completed: { type: Boolean, default: false },
        },
      ],
      completed: [
        {
          missionId: { type: mongoose.Schema.Types.ObjectId, ref: "Mission" },
          completedAt: { type: Date, default: Date.now },
          pointsEarned: Number,
        },
      ],
    },
    preferences: {
      notifications: { type: Boolean, default: true },
      privacy: { type: String, enum: ["public", "friends", "private"], default: "public" },
      theme: { type: String, enum: ["light", "dark"], default: "light" },
    },
    isAdmin: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
)

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()

  try {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Calculate user level based on XP
userSchema.methods.calculateLevel = function () {
  const xp = this.gamification.xp
  const level = Math.floor(xp / 1000) + 1
  this.gamification.level = level
  return level
}

// Add points and XP
userSchema.methods.addPoints = function (points) {
  this.gamification.points += points
  this.gamification.xp += points
  this.calculateLevel()
}

module.exports = mongoose.model("User", userSchema)
