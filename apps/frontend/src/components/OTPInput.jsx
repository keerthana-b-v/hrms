"use client"

import "../styles/OTPInput.css"

function OTPInput({ value, onChange }) {
  const handleChange = (e) => {
    const inputValue = e.target.value.replace(/[^0-9]/g, "").slice(0, 6)
    onChange(inputValue)
  }

  return (
    <div className="otp-input-container">
      <input
        type="text"
        maxLength="6"
        value={value}
        onChange={handleChange}
        placeholder="000000"
        className="otp-input"
      />
    </div>
  )
}

export default OTPInput
