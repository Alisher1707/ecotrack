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

// Use environment variable or default to 5000
const PORT = process.env.PORT || 5000

// Check if port is available
function checkPortAvailable(port) {
  return new Promise((resolve) => {
    const server = require('net').createServer()
    server.listen(port, () => {
      server.once('close', () => resolve(true))
      server.close()
    })
    server.on('error', () => resolve(false))
  })
}

// Find available port if default is busy
async function getAvailablePort(preferredPort) {
  const isAvailable = await checkPortAvailable(preferredPort)
  if (isAvailable) {
    return preferredPort
  }
  
  logger.warn(`Port ${preferredPort} is busy, trying alternative ports...`)
  
  // Try alternative ports
  for (let port = preferredPort + 1; port <= preferredPort + 10; port++) {
    const available = await checkPortAvailable(port)
    if (available) {
      logger.info(`Using port ${port} instead of ${preferredPort}`)
      return port
    }
  }
  
  throw new Error(`No available ports found near ${preferredPort}`)
}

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

// MongoDB Connection with better configuration and retry logic
const mongoOptions = {
  maxPoolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
  family: 4, // Use IPv4, skip trying IPv6
}

async function connectToMongoDB(retries = 5) {
  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/ecotrack_dev"
  
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(mongoUri, mongoOptions)
      logger.info("MongoDB connected successfully", {
        database: process.env.MONGODB_URI ? "cloud" : "local",
        environment: process.env.NODE_ENV,
        attempt: i + 1,
      })
      return
    } catch (err) {
      const isLastAttempt = i === retries - 1
      
      logger.error(`MongoDB connection attempt ${i + 1} failed:`, {
        error: err.message,
        isLastAttempt,
        retryIn: isLastAttempt ? 'none' : '5 seconds'
      })
      
      if (isLastAttempt) {
        if (process.env.NODE_ENV === 'production') {
          logger.error("MongoDB connection failed in production. Exiting...")
          process.exit(1)
        } else {
          logger.warn("MongoDB connection failed in development. Server will start without database.")
          return
        }
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000))
    }
  }
}

// Connect to MongoDB
connectToMongoDB()

// MongoDB connection event handlers with auto-reconnect
mongoose.connection.on("error", (err) => {
  logger.error("MongoDB connection error:", err)
  if (process.env.NODE_ENV === 'production') {
    // In production, try to reconnect on error
    setTimeout(() => {
      logger.info("Attempting to reconnect to MongoDB...")
      connectToMongoDB(3) // Retry with 3 attempts
    }, 5000)
  }
})

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected")
  if (process.env.NODE_ENV === 'production') {
    // In production, try to reconnect
    setTimeout(() => {
      logger.info("Attempting to reconnect to MongoDB after disconnection...")
      connectToMongoDB(3)
    }, 5000)
  }
})

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB reconnected successfully")
})

mongoose.connection.on("connected", () => {
  logger.info("MongoDB connection established")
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

// Start server with dynamic port selection
async function startServer() {
  try {
    const availablePort = await getAvailablePort(PORT)
    
    const server = app.listen(availablePort, () => {
      logger.info(`🚀 EcoTrack Server started`, {
        port: availablePort,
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

      const bind = typeof availablePort === "string" ? "Pipe " + availablePort : "Port " + availablePort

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

    return server
  } catch (error) {
    logger.error("Failed to start server:", error)
    process.exit(1)
  }
}

// Start the server
startServer().then(server => {
  module.exports = { app, server }
}).catch(error => {
  logger.error("Server startup failed:", error)
  process.exit(1)
})

module.exports = { app }
