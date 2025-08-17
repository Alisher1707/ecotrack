const mongoose = require("mongoose")

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    excerpt: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["climate-change", "renewable-energy", "sustainable-living", "conservation", "green-technology", "policy"],
    },
    tags: [String],
    featuredImage: String,
    readTime: Number, // in minutes
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    isPublished: { type: Boolean, default: false },
    publishedAt: Date,
    isFeatured: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
)

// Index for efficient querying
articleSchema.index({ category: 1, isPublished: 1, publishedAt: -1 })
articleSchema.index({ slug: 1 })

module.exports = mongoose.model("Article", articleSchema)
