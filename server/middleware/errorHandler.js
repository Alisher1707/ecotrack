const logger = require("../utils/logger")

// Custom error class
class AppError extends Error {
  constructor(message, statusCode, code = null) {
    super(message)
    this.statusCode = statusCode
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error"
    this.isOperational = true
    this.code = code

    Error.captureStackTrace(this, this.constructor)
  }
}

// Handle Mongoose cast errors
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`
  return new AppError(message, 400, "INVALID_ID")
}

// Handle Mongoose duplicate field errors
const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0]
  const message = `Duplicate field value: ${value}. Please use another value!`
  return new AppError(message, 400, "DUPLICATE_FIELD")
}

// Handle Mongoose validation errors
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message)
  const message = `Invalid input data. ${errors.join(". ")}`
  return new AppError(message, 400, "VALIDATION_ERROR")
}

// Handle JWT errors
const handleJWTError = () =>
  new AppError("Invalid token. Please log in again!", 401, "INVALID_TOKEN")

const handleJWTExpiredError = () =>
  new AppError("Your token has expired! Please log in again.", 401, "TOKEN_EXPIRED")

// Send error in development
const sendErrorDev = (err, res) => {
  logger.error("Error details:", {
    error: err.message,
    stack: err.stack,
    statusCode: err.statusCode,
  })

  res.status(err.statusCode || 500).json({
    status: err.status || "error",
    error: err,
    message: err.message,
    stack: err.stack,
  })
}

// Send error in production
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    logger.warn("Operational error:", {
      message: err.message,
      statusCode: err.statusCode,
      code: err.code,
    })

    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      code: err.code,
    })
  } else {
    // Programming or other unknown error: don't leak error details
    logger.error("Programming error:", {
      error: err.message,
      stack: err.stack,
    })

    res.status(500).json({
      status: "error",
      message: "Something went wrong!",
      code: "INTERNAL_ERROR",
    })
  }
}

// Global error handling middleware
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500
  err.status = err.status || "error"

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res)
  } else {
    let error = { ...err }
    error.message = err.message

    // Handle specific error types
    if (error.name === "CastError") error = handleCastErrorDB(error)
    if (error.code === 11000) error = handleDuplicateFieldsDB(error)
    if (error.name === "ValidationError") error = handleValidationErrorDB(error)
    if (error.name === "JsonWebTokenError") error = handleJWTError()
    if (error.name === "TokenExpiredError") error = handleJWTExpiredError()

    sendErrorProd(error, res)
  }
}

// Catch async errors
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next)
  }
}

// Handle unhandled routes
const handleNotFound = (req, res, next) => {
  const err = new AppError(`Can't find ${req.originalUrl} on this server!`, 404, "NOT_FOUND")
  next(err)
}

// Graceful shutdown handlers
const handleUncaughtException = () => {
  process.on("uncaughtException", (err) => {
    logger.error("UNCAUGHT EXCEPTION! 💥 Shutting down...", {
      error: err.message,
      stack: err.stack,
    })
    process.exit(1)
  })
}

const handleUnhandledRejection = (server) => {
  process.on("unhandledRejection", (err) => {
    logger.error("UNHANDLED REJECTION! 💥 Shutting down...", {
      error: err.message,
      stack: err.stack,
    })
    server.close(() => {
      process.exit(1)
    })
  })
}

const handleSIGTERM = (server) => {
  process.on("SIGTERM", () => {
    logger.info("👋 SIGTERM RECEIVED. Shutting down gracefully")
    server.close(() => {
      logger.info("💥 Process terminated!")
    })
  })
}

module.exports = {
  AppError,
  globalErrorHandler,
  catchAsync,
  handleNotFound,
  handleUncaughtException,
  handleUnhandledRejection,
  handleSIGTERM,
}