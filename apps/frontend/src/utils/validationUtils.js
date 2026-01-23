/**
 * Validation Rules Configuration
 * Define custom validation rules for specific field types
 */
export const VALIDATION_RULES = {
  aadhaar: {
    test: (value) => /^\d{12}$/.test(value),
    message: "Aadhaar must be exactly 12 digits",
  },
  email: {
    test: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: "Invalid email format",
  },
  phone: {
    test: (value) => /^\d{7,15}$/.test(value),
    message: "Phone number must be 7-15 digits",
  },
  date: {
    test: (value) => {
      if (!value) return false
      const date = new Date(value)
      return date instanceof Date && !isNaN(date)
    },
    message: "Invalid date format",
  },
}

/**
 * Validate a single field with type-specific rules
 * @param {string} value - The field value to validate
 * @param {string} fieldType - The type of field (e.g., 'email', 'aadhaar', 'phone')
 * @param {boolean} isRequired - Whether the field is required
 * @returns {string|null} - Error message or null if valid
 */
export const validateField = (value, fieldType, isRequired = true) => {
  // Check if field is required and empty
  if (isRequired && (!value || (typeof value === "string" && value.trim() === ""))) {
    return "This field is required"
  }

  // If field is not required and empty, it's valid
  if (!isRequired && (!value || (typeof value === "string" && value.trim() === ""))) {
    return null
  }

  // Apply type-specific validation rules
  const rule = VALIDATION_RULES[fieldType]
  if (rule && !rule.test(value)) {
    return rule.message
  }

  return null
}

/**
 * Validate multiple fields at once
 * @param {object} formData - Object containing form field values
 * @param {array} requiredFields - Array of required field names
 * @param {object} fieldTypes - Map of fieldName -> fieldType (for custom validation)
 * @returns {object} - Object with field names as keys and error messages as values
 */
export const validateStep = (formData, requiredFields, fieldTypes = {}) => {
  const errors = {}

  requiredFields.forEach((field) => {
    const value = formData[field]
    const fieldType = fieldTypes[field] || null
    const error = validateField(value, fieldType, true)

    if (error) {
      errors[field] = error
    }
  })

  return errors
}

/**
 * Validate optional fields only if they have a value
 * @param {object} formData - Object containing form field values
 * @param {array} optionalFields - Array of optional field names with their types
 * @returns {object} - Object with field names as keys and error messages as values
 */
export const validateOptionalFields = (formData, optionalFields = {}) => {
  const errors = {}

  Object.entries(optionalFields).forEach(([field, fieldType]) => {
    const value = formData[field]
    // Only validate if field has a value
    if (value) {
      const error = validateField(value, fieldType, false)
      if (error) {
        errors[field] = error
      }
    }
  })

  return errors
}

/**
 * Check if all errors are cleared (form is valid)
 * @param {object} errors - The errors object
 * @returns {boolean} - True if no errors exist
 */
export const isFormValid = (errors) => {
  return Object.keys(errors).length === 0
}
