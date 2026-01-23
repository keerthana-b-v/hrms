"use client"

import { useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { verifyPasswordResetOTP } from "../services/api"
import "../styles/auth.css"

function VerifyCodePage() {
  const navigate = useNavigate()
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const inputRefs = useRef([])

  const email = sessionStorage.getItem("resetEmail")

  if (!email) {
    navigate("/login")
    return null
  }

  const handleOtpChange = (value, index) => {
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value

    if (value.length === 1 && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    setOtp(newOtp)
  }

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    setError("")

    const otpCode = otp.join("")
    if (otpCode.length !== 6) {
      setError("Please enter all 6 digits")
      return
    }

    setLoading(true)

    try {
      const response = await verifyPasswordResetOTP(email, otpCode)

      if (response.success) {
        sessionStorage.setItem("resetToken", response.reset_token)
        navigate("/reset-password")
      } else {
        setError(response.message || "Invalid verification code. Please try again.")
        setOtp(["", "", "", "", "", ""])
        inputRefs.current[0]?.focus()
      }
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleBackToLogin = () => {
    sessionStorage.removeItem("resetEmail")
    navigate("/login")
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

        {/* Step Info */}
        <div className="step-info">
          <p className="step-description">Enter the verification code sent to your email.</p>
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

        <form onSubmit={handleVerifyOTP} className="auth-form">
          {/* OTP Input Fields */}
          <div className="form-group">
            <label className="form-label">Verification Code</label>
            <div className="otp-container">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target.value, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className="otp-input"
                  aria-label={`Digit ${index + 1}`}
                  disabled={loading}
                />
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading || otp.join("").length !== 6} className="btn btn-primary">
            {loading ? (
              <>
                <span className="spinner"></span>
                Verifying...
              </>
            ) : (
              "VERIFY CODE"
            )}
          </button>

          <button type="button" onClick={handleBackToLogin} className="btn btn-secondary" disabled={loading}>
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

export default VerifyCodePage
