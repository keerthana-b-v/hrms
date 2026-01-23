"use client"

export default function FormField({
  label,
  type = "text",
  value,
  onChange,
  error,
  required = false,
  placeholder,
  disabled = false,
  className = "",
}) {
  return (
    <div className="form-field">
      <label>
        {label}
        {required && <span className="required">*</span>}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className={`${error ? "error" : ""} ${className}`}
        disabled={disabled}
      />
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
