"use client"
import { COUNTRY_CODES } from "../utils/countryData"
import "../styles/PhoneInput.css"

export default function PhoneInputWithCountryCode({
  label,
  countryCode,
  phone,
  onCountryCodeChange,
  onPhoneChange,
  required = false,
  error = null,
}) {
  return (
    <div className="phone-input-group">
      <label className="phone-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
      <div className="phone-input-wrapper">
        <select className="phone-code-select" value={countryCode} onChange={(e) => onCountryCodeChange(e.target.value)}>
          <option value="">Code</option>
          {COUNTRY_CODES.map((cc, idx) => (
            <option key={idx} value={cc.code}>
              {cc.code} ({cc.name})
            </option>
          ))}
        </select>
        <input
          type="tel"
          className="phone-number-input"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
        />
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
