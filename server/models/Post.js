const mongoose = require("mongoose")

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["achievement", "mission_completion", "carbon_footprint", "general", "educational"],
      required: true,
    },
    content: {
      text: String,
      image: String,
      data: mongoose.Schema.Types.Mixed, // For storing achievement/mission/carbon data
    },
    likes: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      },
    ],
    shares: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        platform: String, // twitter, facebook, instagram, etc.
        createdAt: { type: Date, default: Date.now },
      },
    ],
    tags: [String],
    visibility: {
      type: String,
      enum: ["public", "friends", "private"],
      default: "public",
    },
    isReported: { type: Boolean, default: false },
    reportCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
)

// Index for efficient querying
postSchema.index({ author: 1, createdAt: -1 })
postSchema.index({ type: 1, visibility: 1, isActive: 1 })

module.exports = mongoose.model("Post", postSchema)
