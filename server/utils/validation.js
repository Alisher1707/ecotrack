const validator = require("validator")

class ValidationUtils {
  static validateEmail(email) {
    return validator.isEmail(email)
  }

  static validatePassword(password) {
    return {
      isValid: password && password.length >= 6,
      message: password ? "Password must be at least 6 characters long" : "Password is required",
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
      return input.trim()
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

module.exports = ValidationUtils
