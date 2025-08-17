const express = require("express")
const mongoose = require("mongoose")
const dotenv = require("dotenv")

// Load environment variables first
dotenv.config()

// Import modules after env loading
const logger = require("./utils/logger")
const { setupSecurity } = require("./middleware/security")
const { requestLogger, requestId, logRequestContext } = require("./middleware/requestLogger")
const { 
  globalErrorHandler, 
  handleNotFound, 
  handleUncaughtException, 
  handleUnhandledRejection, 
  handleSIGTERM 
} = require("./middleware/errorHandler")

// Route imports
const authRoutes = require("./routes/auth")
const carbonRoutes = require("./routes/carbon")
const missionRoutes = require("./routes/missions")
const socialRoutes = require("./routes/social")
const adminRoutes = require("./routes/admin")

// Handle uncaught exceptions before any other code
handleUncaughtException()

const app = express()
const PORT = process.env.PORT || 5000

// Trust proxy settings (important for deployment behind reverse proxy)
app.set("trust proxy", 1)

// Request ID and logging middleware (before security)
app.use(requestId)
app.use(requestLogger)

// Security middleware setup
setupSecurity(app)

// Body parsing middleware
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// Request context logging
app.use(logRequestContext)

// MongoDB Connection with better configuration
const mongoOptions = {
  maxPoolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
}

mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/ecotrack_dev", mongoOptions)
  .then(() => {
    logger.info("MongoDB connected successfully", {
      database: process.env.MONGODB_URI ? "cloud" : "local",
      environment: process.env.NODE_ENV,
    })
  })
  .catch((err) => {
    logger.error("MongoDB connection error:", err)
    logger.warn("Server will start without database connection for development")
    // Don't exit in development mode, allow server to start without DB
    if (process.env.NODE_ENV === 'production') {
      process.exit(1)
    }
  })

// MongoDB connection event handlers
mongoose.connection.on("error", (err) => {
  logger.error("MongoDB connection error:", err)
})

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected")
})

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB reconnected")
})

// Graceful shutdown for MongoDB
process.on("SIGINT", async () => {
  try {
    await mongoose.connection.close()
    logger.info("MongoDB connection closed through app termination")
    process.exit(0)
  } catch (err) {
    logger.error("Error during MongoDB shutdown:", err)
    process.exit(1)
  }
})

// API Routes
app.use("/api/auth", authRoutes)
app.use("/api/carbon", carbonRoutes)
app.use("/api/missions", missionRoutes)
app.use("/api/social", socialRoutes)
app.use("/api/admin", adminRoutes)

// Health check endpoint with detailed status
app.get("/api/health", (req, res) => {
  const healthData = {
    status: "OK",
    message: "EcoTrack API is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: require("./package.json").version,
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  }

  // If database is not connected, return 503
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      ...healthData,
      status: "ERROR",
      message: "Database connection unavailable",
    })
  }

  res.json(healthData)
})

// Liveness probe for Kubernetes
app.get("/api/health/live", (req, res) => {
  res.status(200).json({ status: "alive" })
})

// Readiness probe for Kubernetes
app.get("/api/health/ready", (req, res) => {
  if (mongoose.connection.readyState === 1) {
    res.status(200).json({ status: "ready" })
  } else {
    res.status(503).json({ status: "not ready", reason: "database not connected" })
  }
})

// Handle unmatched routes
app.use(handleNotFound)

// Global error handling middleware (must be last)
app.use(globalErrorHandler)

// Start server
const server = app.listen(PORT, () => {
  logger.info(`🚀 EcoTrack Server started`, {
    port: PORT,
    environment: process.env.NODE_ENV,
    nodeVersion: process.version,
    timestamp: new Date().toISOString(),
  })
})

// Handle unhandled rejections and SIGTERM
handleUnhandledRejection(server)
handleSIGTERM(server)

// Handle server errors
server.on("error", (error) => {
  if (error.syscall !== "listen") {
    throw error
  }

  const bind = typeof PORT === "string" ? "Pipe " + PORT : "Port " + PORT

  switch (error.code) {
    case "EACCES":
      logger.error(bind + " requires elevated privileges")
      process.exit(1)
      break
    case "EADDRINUSE":
      logger.error(bind + " is already in use")
      process.exit(1)
      break
    default:
      throw error
  }
})

module.exports = { app, server }
