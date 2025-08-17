const morgan = require("morgan")
const logger = require("../utils/logger")

// Custom morgan tokens
morgan.token("id", (req) => req.id)
morgan.token("real-ip", (req) => {
  return req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || req.connection.remoteAddress
})

// Custom format for morgan
const morganFormat = process.env.NODE_ENV === "production"
  ? ':real-ip - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms'
  : ':method :url :status :response-time ms - :res[content-length]'

// Morgan middleware configuration
const requestLogger = morgan(morganFormat, {
  stream: logger.stream,
  skip: (req, res) => {
    // Skip logging for health checks and static files in production
    if (process.env.NODE_ENV === "production") {
      return req.url === "/api/health" || req.url.startsWith("/static/")
    }
    return false
  },
})

// Request ID middleware
const requestId = (req, res, next) => {
  req.id = Math.random().toString(36).substr(2, 9)
  res.setHeader("X-Request-ID", req.id)
  next()
}

// Request context logging
const logRequestContext = (req, res, next) => {
  const start = Date.now()
  
  res.on("finish", () => {
    const duration = Date.now() - start
    const context = {
      requestId: req.id,
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
      userAgent: req.get("User-Agent"),
      ip: req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || req.connection.remoteAddress,
      userId: req.user?.id || "anonymous",
    }

    if (res.statusCode >= 400) {
      logger.warn("Request completed with error", context)
    } else {
      logger.info("Request completed", context)
    }
  })

  next()
}

module.exports = {
  requestLogger,
  requestId,
  logRequestContext,
}