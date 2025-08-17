const helmet = require("helmet")
const cors = require("cors")
const rateLimit = require("express-rate-limit")
const slowDown = require("express-slow-down")
const mongoSanitize = require("express-mongo-sanitize")
const xss = require("xss-clean")
const hpp = require("hpp")
const compression = require("compression")

// Rate limiting configuration
const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: message,
        retryAfter: Math.round(windowMs / 1000),
      })
    },
  })
}

// Speed limiting configuration
const createSpeedLimit = (windowMs, delayAfter, delayMs) => {
  return slowDown({
    windowMs,
    delayAfter,
    delayMs,
    maxDelayMs: delayMs * 10,
  })
}

// General rate limiting
const generalLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // limit each IP to 100 requests per windowMs
  "Too many requests from this IP, please try again later."
)

// Strict rate limiting for auth endpoints
const authLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  5, // limit each IP to 5 requests per windowMs
  "Too many authentication attempts, please try again later."
)

// API rate limiting
const apiLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  1000, // limit each IP to 1000 requests per windowMs
  "API rate limit exceeded."
)

// Speed limiting for expensive operations
const heavyOperationSpeedLimit = createSpeedLimit(
  15 * 60 * 1000, // 15 minutes
  10, // start slowing down after 10 requests
  1000 // add 1 second delay per request after threshold
)

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.CORS_ORIGIN?.split(",") || ["http://localhost:3000"]
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true)
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error("Not allowed by CORS"))
    }
  },
  credentials: process.env.CORS_CREDENTIALS === "true",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["X-Total-Count", "X-Page-Count"],
  maxAge: 86400, // 24 hours
}

// Helmet configuration for security headers
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}

// Security middleware setup
const setupSecurity = (app) => {
  // Trust proxy (important for rate limiting behind reverse proxy)
  app.set("trust proxy", 1)

  // Compression
  app.use(compression())

  // Security headers
  app.use(helmet(helmetOptions))

  // CORS
  app.use(cors(corsOptions))

  // Data sanitization against NoSQL query injection
  app.use(mongoSanitize())

  // Data sanitization against XSS
  app.use(xss())

  // Prevent parameter pollution
  app.use(hpp({
    whitelist: ["category", "difficulty", "tags"] // Allow these params to be duplicated
  }))

  // General rate limiting
  app.use("/api/", generalLimiter)
  
  // Auth-specific rate limiting
  app.use("/api/auth/login", authLimiter)
  app.use("/api/auth/register", authLimiter)
  
  // API rate limiting for heavy operations
  app.use("/api/carbon/calculate", apiLimiter)
  app.use("/api/carbon/calculate", heavyOperationSpeedLimit)
}

module.exports = {
  setupSecurity,
  authLimiter,
  apiLimiter,
  generalLimiter,
  corsOptions,
}