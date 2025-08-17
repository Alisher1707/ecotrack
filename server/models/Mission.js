const mongoose = require("mongoose")

const missionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["transport", "energy", "food", "waste", "water", "lifestyle"],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ["easy", "medium", "hard"],
    },
    points: {
      type: Number,
      required: true,
      min: 10,
      max: 1000,
    },
    duration: {
      type: Number, // in days
      required: true,
      min: 1,
      max: 365,
    },
    requirements: [
      {
        type: String,
        description: String,
        target: Number,
        unit: String,
      },
    ],
    carbonImpact: {
      type: Number, // CO2 saved in kg
      required: true,
    },
    icon: String,
    image: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    participants: {
      type: Number,
      default: 0,
    },
    completions: {
      type: Number,
      default: 0,
    },
    tags: [String],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
)

// Index for efficient querying
missionSchema.index({ category: 1, difficulty: 1, isActive: 1 })

module.exports = mongoose.model("Mission", missionSchema)
