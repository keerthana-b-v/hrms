"use client"

import { useState, useEffect } from "react"
import { resetPassword } from "../services/api"
import { useRouter } from "next/navigation"
import "../styles/LoginPage.css"

function SetNewPasswordPage() {
  const router = useRouter()
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [resetToken, setResetToken] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  const [passwordStrength, setPasswordStrength] = useState({
    minLength: false,
    hasNumber: false,
    hasUppercase: false,
  })

  useEffect(() => {
    const token = sessionStorage.getItem("resetToken")
    if (!token) {
      router.push("/login")
    } else {
      setResetToken(token)
    }
  }, [router])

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

  const isPasswordValid = newPassword.length >= 8 && /\d/.test(newPassword) && /[A-Z]/.test(newPassword)

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError("")

    // Validation checks
    if (!newPassword || !confirmPassword) {
      setError("Both password fields are required")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (!isPasswordValid) {
      setError("Password must be at least 8 characters with a number and uppercase letter")
      return
    }

    setLoading(true)

    try {
      const response = await resetPassword(resetToken, newPassword, confirmPassword)
      if (response.success) {
        setSuccess(true)
        setSuccessMessage("Your password has been successfully reset.")
        sessionStorage.removeItem("resetToken")

        // Redirect after 2 seconds
        setTimeout(() => {
          router.push("/login")
        }, 2000)
      } else {
        setError(response.message || "Failed to reset password")
      }
    } catch (err) {
      setError("Error: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-badge">
              <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
                <path d="M9 11l3 3L15 9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="logo-text">HRMS</p>
          </div>

          <div className="success-container">
            <div className="success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="success-title">Password Reset Successful</h2>
            <p className="success-message">{successMessage}</p>
            <p className="success-redirect">Redirecting to login...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-badge">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
              <path d="M9 11l3 3L15 9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="logo-text">HRMS</p>
        </div>

        <div className="step-info">
          <h2 className="step-title">Reset Your Password</h2>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" aria-live="polite" aria-atomic="true">
            <svg className="alert-icon" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" />
              <text x="12" y="16" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">
                !
              </text>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleResetPassword} className="login-form">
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
                required
                placeholder="Enter new password"
                className="form-input"
                aria-required="true"
                aria-describedby="password-requirements"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowNewPassword(!showNewPassword)}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" strokeWidth="2" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>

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
                required
                placeholder="Confirm your password"
                className="form-input"
                aria-required="true"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" strokeWidth="2" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Reset Password Button - Disabled until valid password */}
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

          {/* Back to Login Button */}
          <button type="button" onClick={() => router.push("/login")} className="btn btn-secondary">
            Back to Login
          </button>
        </form>
      </div>
    </div>
  )
}

export default SetNewPasswordPage
