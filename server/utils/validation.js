const Joi = require("joi")
const { body, param, query, validationResult } = require("express-validator")
const { AppError } = require("../middleware/errorHandler")
const validator = require("validator")

// Legacy validation utils (keeping for backward compatibility)
class ValidationUtils {
  static validateEmail(email) {
    return validator.isEmail(email)
  }

  static validatePassword(password) {
    return {
      isValid: password && password.length >= 8 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])/.test(password),
      message: password ? "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character" : "Password is required",
    }
  }

  static validateUsername(username) {
    const isValid = username && username.length >= 3 && username.length <= 30 && /^[a-zA-Z0-9_]+$/.test(username)
    return {
      isValid,
      message: isValid ? "" : "Username must be 3-30 characters and contain only letters, numbers, and underscores",
    }
  }

  static sanitizeInput(input) {
    if (typeof input === "string") {
      return input.trim().replace(/[<>]/g, "")
    }
    return input
  }

  static validateRegistrationData(data) {
    const errors = []

    if (!data.username) {
      errors.push("Username is required")
    } else {
      const usernameValidation = this.validateUsername(data.username)
      if (!usernameValidation.isValid) {
        errors.push(usernameValidation.message)
      }
    }

    if (!data.email) {
      errors.push("Email is required")
    } else if (!this.validateEmail(data.email)) {
      errors.push("Please enter a valid email address")
    }

    const passwordValidation = this.validatePassword(data.password)
    if (!passwordValidation.isValid) {
      errors.push(passwordValidation.message)
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }
}

// Joi schemas for complex validation
const schemas = {
  // User registration schema
  userRegistration: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required()
      .messages({
        "string.alphanum": "Username must only contain alphanumeric characters",
        "string.min": "Username must be at least 3 characters long",
        "string.max": "Username cannot exceed 30 characters",
        "any.required": "Username is required",
      }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        "string.email": "Please provide a valid email address",
        "any.required": "Email is required",
      }),
    password: Joi.string()
      .min(8)
      .pattern(new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])"))
      .required()
      .messages({
        "string.min": "Password must be at least 8 characters long",
        "string.pattern.base": "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character",
        "any.required": "Password is required",
      }),
    firstName: Joi.string().max(50).optional(),
    lastName: Joi.string().max(50).optional(),
  }),

  // User login schema
  userLogin: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  // Carbon footprint calculation schema
  carbonCalculation: Joi.object({
    transport: Joi.object({
      car: Joi.object({
        distance: Joi.number().min(0).max(100000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      publicTransport: Joi.object({
        distance: Joi.number().min(0).max(100000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      flight: Joi.object({
        distance: Joi.number().min(0).max(100000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      bike: Joi.object({
        distance: Joi.number().min(0).max(100000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      walk: Joi.object({
        distance: Joi.number().min(0).max(100000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
    }).required(),
    food: Joi.object({
      meat: Joi.object({
        servings: Joi.number().min(0).max(100).default(0),
        emissions: Joi.number().min(0).max(1000).default(0),
      }).default({}),
      dairy: Joi.object({
        servings: Joi.number().min(0).max(100).default(0),
        emissions: Joi.number().min(0).max(1000).default(0),
      }).default({}),
      vegetables: Joi.object({
        servings: Joi.number().min(0).max(100).default(0),
        emissions: Joi.number().min(0).max(1000).default(0),
      }).default({}),
      processed: Joi.object({
        servings: Joi.number().min(0).max(100).default(0),
        emissions: Joi.number().min(0).max(1000).default(0),
      }).default({}),
    }).required(),
    energy: Joi.object({
      electricity: Joi.object({
        usage: Joi.number().min(0).max(10000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      gas: Joi.object({
        usage: Joi.number().min(0).max(10000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      heating: Joi.object({
        usage: Joi.number().min(0).max(10000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
      cooling: Joi.object({
        usage: Joi.number().min(0).max(10000).default(0),
        emissions: Joi.number().min(0).max(10000).default(0),
      }).default({}),
    }).required(),
  }),
}

// Middleware to validate request body with Joi
const validateBody = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    })

    if (error) {
      const details = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }))
      
      const validationError = new AppError("Validation failed", 400, "VALIDATION_ERROR")
      validationError.details = details
      return next(validationError)
    }

    req.body = value
    next()
  }
}

// Express-validator chains
const validationChains = {
  // MongoDB ObjectId validation
  mongoId: param("id").isMongoId().withMessage("Invalid ID format"),

  // Pagination validation
  pagination: [
    query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
  ],

  // Search validation
  search: query("search").optional().isLength({ min: 1, max: 100 }).withMessage("Search term must be between 1 and 100 characters"),

  // Progress validation
  progress: body("progress").isFloat({ min: 0, max: 100 }).withMessage("Progress must be between 0 and 100"),
}

// Middleware to handle express-validator results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const details = errors.array().map((error) => ({
      field: error.param,
      message: error.msg,
      value: error.value,
    }))
    
    const validationError = new AppError("Validation failed", 400, "VALIDATION_ERROR")
    validationError.details = details
    return next(validationError)
  }
  next()
}

module.exports = {
  ValidationUtils,
  schemas,
  validateBody,
  validationChains,
  handleValidationErrors,
}
