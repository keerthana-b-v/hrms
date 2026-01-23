"use client"

import { useState, useCallback } from "react"
import { validateStep, validateOptionalFields, isFormValid } from "../utils/validationUtils"

/**
 * Custom hook for managing form step validation
 * Handles errors, touched fields, and validation triggers
 * @param {object} initialData - Initial form data
 * @param {array} requiredFields - List of required field names
 * @param {object} optionalFields - Map of optional field names to their validation types
 * @param {function} onValidationChange - Callback when validation status changes
 * @returns {object} - Validation state and methods
 */
export const useStepValidation = (
  initialData = {},
  requiredFields = [],
  optionalFields = {},
  onValidationChange = null,
) => {
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // Validate the step whenever formData changes
  const validateCurrentStep = useCallback(
    (formData) => {
      const requiredErrors = validateStep(formData, requiredFields, optionalFields)
      const optionalErrors = validateOptionalFields(formData, optionalFields)
      const allErrors = { ...requiredErrors, ...optionalErrors }

      setErrors(allErrors)
      const isValid = isFormValid(allErrors)

      // Notify parent component of validation status
      if (onValidationChange) {
        onValidationChange(isValid)
      }

      return isValid
    },
    [requiredFields, optionalFields, onValidationChange],
  )

  // Mark a field as touched (user interacted with it)
  const markFieldTouched = useCallback((fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }))
  }, [])

  // Clear a specific field's error (when user starts correcting)
  const clearFieldError = useCallback((fieldName) => {
    setErrors((prev) => {
      const updated = { ...prev }
      delete updated[fieldName]
      return updated
    })
  }, [])

  // Reset all errors and touched state (for form reset)
  const resetValidation = useCallback(() => {
    setErrors({})
    setTouched({})
  }, [])

  return {
    errors,
    touched,
    validateCurrentStep,
    markFieldTouched,
    clearFieldError,
    resetValidation,
  }
}
