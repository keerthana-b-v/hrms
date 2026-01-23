"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { resetPassword } from "../services/api"
import "../styles/auth.css"

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [resetToken, setResetToken] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const [passwordStrength, setPasswordStrength] = useState({
    minLength: false,
    hasNumber: false,
    hasUppercase: false,
  })

  useEffect(() => {
    const token = sessionStorage.getItem("resetToken")
    if (!token) {
      navigate("/login")
    } else {
      setResetToken(token)
    }
  }, [navigate])

  const validatePasswordStrength = (password) => {
    setPasswordStrength({
      minLength: password.length >= 8,
      hasNumber: /\d/.test(password),
      hasUppercase: /[A-Z]/.test(password),
    })
  }

  const handlePasswordChange = (e) => {
    const pwd = e.target.value
    setNewPassword(pwd)
    validatePasswordStrength(pwd)
  }

  const isPasswordValid =
    newPassword.length >= 8 &&
    /\d/.test(newPassword) &&
    /[A-Z]/.test(newPassword) &&
    newPassword === confirmPassword &&
    newPassword.length > 0

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError("")

    if (!newPassword || !confirmPassword) {
      setError("Both password fields are required")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (!isPasswordValid) {
      setError("Password must be at least 8 characters with 1 number and 1 uppercase letter")
      return
    }

    setLoading(true)

    try {
      const response = await resetPassword(resetToken, newPassword, confirmPassword)

      if (response.success) {
        setSuccess(true)
        sessionStorage.removeItem("resetToken")
        sessionStorage.removeItem("resetEmail")

        // Auto redirect after 2 seconds
        setTimeout(() => {
          navigate("/login")
        }, 2000)
      } else {
        setError(response.message || "Failed to reset password. Please try again.")
      }
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="logo-badge">
              <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 11l3 3L15 9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="logo-text">HRMS</p>
          </div>

          <div className="success-container">
            <div className="success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="22 4 12 14.01 9 11.01" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="success-title">Password Reset Successful</h2>
            <p className="success-message">
              Your password has been successfully reset. You can now login with your new password.
            </p>
            <p className="success-redirect">Redirecting to login in 2 seconds...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Logo Header */}
        <div className="auth-header">
          <div className="logo-badge">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 11l3 3L15 9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="logo-text">HRMS</p>
        </div>

        {/* Step Title */}
        <div className="step-info">
          <h2 className="step-title">Reset Your Password</h2>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-error" role="alert" aria-live="polite">
            <svg className="alert-icon" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleResetPassword} className="auth-form">
          {/* New Password Field */}
          <div className="form-group">
            <label htmlFor="new-password" className="form-label">
              New Password
            </label>
            <div className="password-wrapper">
              <input
                id="new-password"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
                className="form-input"
                aria-required="true"
                aria-describedby="password-requirements"
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowNewPassword(!showNewPassword)}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
                disabled={loading}
              >
                {showNewPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>

            {/* Password Requirements */}
            <div className="password-requirements" id="password-requirements">
              <div className={`requirement ${passwordStrength.minLength ? "met" : ""}`}>
                <span className="requirement-icon">{passwordStrength.minLength ? "✓" : "○"}</span>
                At least 8 characters
              </div>
              <div className={`requirement ${passwordStrength.hasNumber ? "met" : ""}`}>
                <span className="requirement-icon">{passwordStrength.hasNumber ? "✓" : "○"}</span>
                At least 1 number
              </div>
              <div className={`requirement ${passwordStrength.hasUppercase ? "met" : ""}`}>
                <span className="requirement-icon">{passwordStrength.hasUppercase ? "✓" : "○"}</span>
                At least 1 uppercase letter
              </div>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirm-password" className="form-label">
              Confirm Password
            </label>
            <div className="password-wrapper">
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="form-input"
                aria-required="true"
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                disabled={loading}
              >
                {showConfirmPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Buttons */}
          <button type="submit" disabled={loading || !isPasswordValid} className="btn btn-primary">
            {loading ? (
              <>
                <span className="spinner"></span>
                Resetting...
              </>
            ) : (
              "RESET PASSWORD"
            )}
          </button>

          <button type="button" onClick={() => navigate("/login")} className="btn btn-secondary" disabled={loading}>
            Back to Login
          </button>
        </form>
      </div>

      <footer className="auth-footer">
        <p>HR Management System © 2025. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default ResetPasswordPage
