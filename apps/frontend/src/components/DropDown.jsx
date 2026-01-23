"use client"
import "../styles/DropDown.css"

export default function DropDown({ label, value, onChange, options, required = false, error = null }) {
  return (
    <div className="dropdown-group">
      <label className="dropdown-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
      <select
        className={`dropdown-select ${error ? "error" : ""}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Select {label}</option>
        {/* {Array.isArray(options) &&
          options.map((option, idx) => (
            <option key={idx} value={typeof option === "string" ? option : option.id || option.code}>
              {typeof option === "string" ? option : option.name || option.country || option.label}
            </option>
          ))} */}
          {Array.isArray(options) &&
  options.map((option, idx) => {
    const value =
      typeof option === "string"
        ? option
        : option.value ?? option.id ?? option.code ?? "";
    const label =
      typeof option === "string"
        ? option
        : option.label ?? option.name ?? option.country ?? "";

    return (
      <option key={idx} value={value}>
        {label}
      </option>
    );
  })}

      </select>
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
