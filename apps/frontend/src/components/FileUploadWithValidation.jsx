"use client"

import { useState } from "react"
import "../styles/FileUpload.css"

export default function FileUploadWithValidation({
  label,
  accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
  maxSizeMB = 5,
  onFileSelect,
  required = false,
  error = null,
  preview = null,
}) {
  const [dragActive, setDragActive] = useState(false)
  const [fileName, setFileName] = useState("")

  const handleFile = (file) => {
    if (!file) return

    const sizeMB = file.size / (1024 * 1024)
    if (sizeMB > maxSizeMB) {
      alert(`File size exceeds ${maxSizeMB}MB limit`)
      return
    }

    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      onFileSelect({
        name: file.name,
        base64: e.target.result,
        type: file.type,
      })
    }
    reader.readAsDataURL(file)
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="file-upload-group">
      <label className="file-upload-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
      <div
        className={`file-upload-area ${dragActive ? "active" : ""} ${error ? "error" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept={accept}
          onChange={(e) => handleFile(e.target.files[0])}
          className="file-input"
          id={`file-${label}`}
        />
        <label htmlFor={`file-${label}`} className="file-upload-label-inner">
          <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span className="upload-text">Drag & drop or click to browse</span>
        </label>
        {fileName && <p className="file-name">{fileName}</p>}
      </div>
      {preview && (
        <div className="file-preview">
          {preview.type?.startsWith("image") ? (
            <img src={preview.base64 || "/placeholder.svg"} alt="Preview" className="preview-image" />
          ) : (
            <span className="preview-text">File: {preview.name}</span>
          )}
        </div>
      )}
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
