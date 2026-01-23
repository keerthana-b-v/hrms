"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { loginWithPassword, requestPasswordResetOTP } from "../services/api"
import { setToken, setUserInfo } from "../utils/auth"
import "../styles/auth.css"

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate()
  const [step, setStep] = useState("login") // login or forgot
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)



  const handleLogin = async (e) => {
  e.preventDefault();
  setError("");

  if (!email || !password) {
    setError("Email and password are required");
    return;
  }

  setLoading(true);
  try {
    const response = await loginWithPassword(email, password);

    console.log("LOGIN RESPONSE:", response); // 🔎 Debugging

    // ✅ Accept either success flag or presence of token
    if (response.success || response.token) {
      // 1. Save Token
      setToken(response.token);

      // 2. Save full user object (must include full_name, role, etc.)
      // Example backend response: { user: { id: 3, full_name: "John Doe", role: "hr", ... } }
      setUserInfo(response.user);

      // 3. Optional: Notify parent if callback exists
      if (onLoginSuccess) {
        onLoginSuccess(response.user);
      }

      // 4. 🔥 CRITICAL FIX: Hard reload to break login loop
      // Forces App.jsx to re-mount and read token/role from localStorage
      window.location.replace("/");
    } else {
      setError(response.message || "Invalid email or password");
    }
  } catch (err) {
    console.error("[v0] Login error:", err);
    setError(err.message || "Login failed. Please try again.");
  } finally {
    setLoading(false);
  }
};


  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setError("")

    if (!email) {
      setError("Email is required")
      return
    }

    setLoading(true)
    try {
      const response = await requestPasswordResetOTP(email)
      
      // Safely check for success property (robustness fix from prior turns)
      if (response?.success) {
        sessionStorage.setItem("resetEmail", email)
        navigate("/verify-code")
      } else {
        setError(response?.message || "Failed to send code. Please check your email and try again.")
      }
    } catch (err) {
      console.error("OTP Request Error:", err);
      const message = err.message || err.toString() || "An unknown network error occurred. Please check your console.";
      setError(message);
    } finally {
      setLoading(false)
    }
  }

  const handleBackToLogin = () => {
    setStep("login")
    setError("")
    setEmail("")
    setPassword("")
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* LOGO HEADER */}
        <div className="auth-header">
          <div className="logo-badge">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 11l3 3L15 9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="logo-text">HRMS</p>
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

        {/* Login Form */}
        {step === "login" && (
          <>
            <form onSubmit={handleLogin} className="auth-form">
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email ID
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="form-input"
                  aria-required="true"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="password-wrapper">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="form-input"
                    aria-required="true"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Logging in...
                  </>
                ) : (
                  "LOGIN"
                )}
              </button>
            </form>

            <div className="forgot-password-section">
              <button
                type="button"
                onClick={() => {
                  setStep("forgot")
                  setError("")
                  setPassword("")
                }}
                className="btn-forgot-password"
              >
                Forgot Password?
              </button>
            </div>
          </>
        )}

        {/* Forgot Password Form */}
        {step === "forgot" && (
          <>
            <div className="step-info">
              <p className="step-description">Enter your email to receive a verification code.</p>
            </div>

            <form onSubmit={handleForgotPassword} className="auth-form">
              <div className="form-group">
                <label htmlFor="forgot-email" className="form-label">
                  Email ID
                </label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="form-input"
                  aria-required="true"
                  disabled={loading}
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Sending...
                  </>
                ) : (
                  "SEND CODE"
                )}
              </button>

              <button type="button" onClick={handleBackToLogin} className="btn btn-secondary" disabled={loading}>
                Back to Login
              </button>
            </form>
          </>
        )}
      </div>

      <footer className="auth-footer">
        <p>HR Management System © 2025. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default LoginPage