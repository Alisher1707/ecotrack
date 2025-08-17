const winston = require("winston")
const path = require("path")

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
}

// Define log colors
const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "white",
}

// Tell winston that you want to link the colors
winston.addColors(colors)

// Chose the aspect of your log customizing the log format
const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
)

// Define different colors for each level when logging to console
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message} ${info.stack || ""}`
  )
)

// Define which transports the logger must use to print out messages
const transports = [
  // Allow console logging only in development
  new winston.transports.Console({
    level: process.env.NODE_ENV === "production" ? "warn" : "debug",
    format: consoleFormat,
  }),
  // Allow to print all the error level messages inside the error.log file
  new winston.transports.File({
    filename: path.join(__dirname, "../logs/error.log"),
    level: "error",
    format,
    maxsize: 5242880, // 5MB
    maxFiles: 5,
  }),
  // Allow to print all the messages level and below inside the all.log file
  new winston.transports.File({
    filename: path.join(__dirname, "../logs/combined.log"),
    format,
    maxsize: 5242880, // 5MB
    maxFiles: 5,
  }),
]

// Create the logger instance that has to be exported and used to log messages
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === "development" ? "debug" : "info"),
  levels,
  format,
  transports,
  // Do not exit on handled exceptions
  exitOnError: false,
})

// Create logs directory if it doesn't exist
const fs = require("fs")
const logsDir = path.join(__dirname, "../logs")
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true })
}

// Morgan stream for HTTP logging
logger.stream = {
  write: (message) => {
    logger.http(message.trim())
  },
}

module.exports = logger