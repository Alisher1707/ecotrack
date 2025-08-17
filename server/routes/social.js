const express = require("express")
const Post = require("../models/Post")
const Article = require("../models/Article")
const User = require("../models/User")
const { auth, adminAuth } = require("../middleware/auth")

const router = express.Router()

// Get social feed
router.get("/feed", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, type } = req.query

    const query = {
      visibility: { $in: ["public"] },
      isActive: true,
    }

    if (type) {
      query.type = type
    }

    const posts = await Post.find(query)
      .populate("author", "username profile.firstName profile.lastName profile.avatar")
      .populate("comments.user", "username profile.firstName profile.lastName profile.avatar")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Post.countDocuments(query)

    // Add user interaction status
    const postsWithUserStatus = posts.map((post) => {
      const postObj = post.toObject()
      return {
        ...postObj,
        isLiked: post.likes.some((like) => like.user.toString() === req.user._id.toString()),
        likesCount: post.likes.length,
        commentsCount: post.comments.length,
        sharesCount: post.shares.length,
      }
    })

    res.json({
      posts: postsWithUserStatus,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get feed error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Create a post
router.post("/posts", auth, async (req, res) => {
  try {
    const { type, content, tags, visibility = "public" } = req.body

    if (!type || !content) {
      return res.status(400).json({ error: "Type and content are required" })
    }

    const post = new Post({
      author: req.user._id,
      type,
      content,
      tags: tags || [],
      visibility,
    })

    await post.save()
    await post.populate("author", "username profile.firstName profile.lastName profile.avatar")

    res.status(201).json({
      message: "Post created successfully",
      post: {
        ...post.toObject(),
        isLiked: false,
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
      },
    })
  } catch (error) {
    console.error("Create post error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Like/unlike a post
router.post("/posts/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ error: "Post not found" })
    }

    const existingLikeIndex = post.likes.findIndex((like) => like.user.toString() === req.user._id.toString())

    if (existingLikeIndex > -1) {
      // Unlike
      post.likes.splice(existingLikeIndex, 1)
      await post.save()

      res.json({
        message: "Post unliked",
        isLiked: false,
        likesCount: post.likes.length,
      })
    } else {
      // Like
      post.likes.push({
        user: req.user._id,
        createdAt: new Date(),
      })
      await post.save()

      res.json({
        message: "Post liked",
        isLiked: true,
        likesCount: post.likes.length,
      })
    }
  } catch (error) {
    console.error("Like post error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Add comment to post
router.post("/posts/:id/comments", auth, async (req, res) => {
  try {
    const { text } = req.body

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Comment text is required" })
    }

    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ error: "Post not found" })
    }

    const comment = {
      user: req.user._id,
      text: text.trim(),
      createdAt: new Date(),
      likes: [],
    }

    post.comments.push(comment)
    await post.save()

    await post.populate("comments.user", "username profile.firstName profile.lastName profile.avatar")

    const newComment = post.comments[post.comments.length - 1]

    res.status(201).json({
      message: "Comment added successfully",
      comment: newComment,
      commentsCount: post.comments.length,
    })
  } catch (error) {
    console.error("Add comment error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Share post
router.post("/posts/:id/share", auth, async (req, res) => {
  try {
    const { platform = "general" } = req.body

    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ error: "Post not found" })
    }

    // Check if user already shared on this platform
    const existingShare = post.shares.find(
      (share) => share.user.toString() === req.user._id.toString() && share.platform === platform,
    )

    if (!existingShare) {
      post.shares.push({
        user: req.user._id,
        platform,
        createdAt: new Date(),
      })
      await post.save()
    }

    // Generate share content based on post type
    let shareContent = ""
    switch (post.type) {
      case "achievement":
        shareContent = `I just unlocked a new achievement on EcoTrack! ${post.content.text}`
        break
      case "mission_completion":
        shareContent = `I completed an eco-mission on EcoTrack and saved ${post.content.data?.carbonSaved || 0}kg of CO2!`
        break
      case "carbon_footprint":
        shareContent = `I calculated my carbon footprint on EcoTrack. Join me in tracking your environmental impact!`
        break
      default:
        shareContent = post.content.text
    }

    res.json({
      message: "Post shared successfully",
      shareContent,
      shareUrl: `${process.env.FRONTEND_URL}/posts/${post._id}`,
      sharesCount: post.shares.length,
    })
  } catch (error) {
    console.error("Share post error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get user's posts
router.get("/posts/user/:userId", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query
    const { userId } = req.params

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Check privacy settings
    const query = { author: userId, isActive: true }

    if (userId !== req.user._id.toString()) {
      // Not the current user, respect privacy settings
      if (user.preferences.privacy === "private") {
        return res.status(403).json({ error: "User profile is private" })
      }
      query.visibility = { $in: ["public"] }
    }

    const posts = await Post.find(query)
      .populate("author", "username profile.firstName profile.lastName profile.avatar")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Post.countDocuments(query)

    const postsWithUserStatus = posts.map((post) => {
      const postObj = post.toObject()
      return {
        ...postObj,
        isLiked: post.likes.some((like) => like.user.toString() === req.user._id.toString()),
        likesCount: post.likes.length,
        commentsCount: post.comments.length,
        sharesCount: post.shares.length,
      }
    })

    res.json({
      posts: postsWithUserStatus,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get user posts error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get educational articles
router.get("/articles", async (req, res) => {
  try {
    const { page = 1, limit = 10, category, difficulty, search, featured } = req.query

    const query = { isPublished: true }

    if (category) query.category = category
    if (difficulty) query.difficulty = difficulty
    if (featured === "true") query.isFeatured = true
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ]
    }

    const articles = await Article.find(query)
      .populate("author", "username profile.firstName profile.lastName")
      .select("-content") // Exclude full content for list view
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Article.countDocuments(query)

    res.json({
      articles,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error("Get articles error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get single article
router.get("/articles/:slug", async (req, res) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug, isPublished: true }).populate(
      "author",
      "username profile.firstName profile.lastName profile.avatar",
    )

    if (!article) {
      return res.status(404).json({ error: "Article not found" })
    }

    // Increment view count
    article.views += 1
    await article.save()

    res.json(article)
  } catch (error) {
    console.error("Get article error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Like/unlike article
router.post("/articles/:id/like", auth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)

    if (!article) {
      return res.status(404).json({ error: "Article not found" })
    }

    const existingLikeIndex = article.likes.findIndex((like) => like.toString() === req.user._id.toString())

    if (existingLikeIndex > -1) {
      // Unlike
      article.likes.splice(existingLikeIndex, 1)
      await article.save()

      res.json({
        message: "Article unliked",
        isLiked: false,
        likesCount: article.likes.length,
      })
    } else {
      // Like
      article.likes.push(req.user._id)
      await article.save()

      res.json({
        message: "Article liked",
        isLiked: true,
        likesCount: article.likes.length,
      })
    }
  } catch (error) {
    console.error("Like article error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Report post
router.post("/posts/:id/report", auth, async (req, res) => {
  try {
    const { reason } = req.body

    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ error: "Post not found" })
    }

    post.reportCount += 1
    if (post.reportCount >= 5) {
      post.isReported = true
    }

    await post.save()

    res.json({ message: "Post reported successfully" })
  } catch (error) {
    console.error("Report post error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

// Create article (admin only)
router.post("/articles", adminAuth, async (req, res) => {
  try {
    const { title, excerpt, content, category, tags, featuredImage, readTime, difficulty, isFeatured } = req.body

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    const article = new Article({
      title,
      slug,
      excerpt,
      content,
      author: req.user._id,
      category,
      tags: tags || [],
      featuredImage,
      readTime,
      difficulty,
      isFeatured: isFeatured || false,
      isPublished: true,
      publishedAt: new Date(),
    })

    await article.save()

    res.status(201).json({
      message: "Article created successfully",
      article,
    })
  } catch (error) {
    console.error("Create article error:", error)
    res.status(500).json({ error: "Server error" })
  }
})

module.exports = router
