import React, { useState, useEffect } from "react"
import "../styles/document-upload.css"
import { getToken } from "../utils/auth"

function DocumentUpload({ data = {}, onUpdate }) {
  const [documents, setDocuments] = useState(data || {})
  const [uploading, setUploading] = useState({})
  const [uploadErrors, setUploadErrors] = useState({})

  useEffect(() => {
     if(data) setDocuments(data);
  }, [data]);

  const handleFileUpload = async (e, docType) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setUploadErrors({
        ...uploadErrors,
        [docType]: "File size exceeds 5MB limit",
      })
      return
    }

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"]
    if (!allowedTypes.includes(file.type)) {
      setUploadErrors({
        ...uploadErrors,
        [docType]: "Invalid file type. Only PDF and images allowed",
      })
      return
    }

    setUploading({ ...uploading, [docType]: true })
    setUploadErrors({ ...uploadErrors, [docType]: null })

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("type", docType) // backend expects 'type' not 'docType'

      const token = getToken();
      const response = await fetch("http://localhost:5000/api/onboarding/upload", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const result = await response.json()

      const newDocuments = {
        ...documents,
        [docType]: {
          name: file.name,
          size: (file.size / 1024).toFixed(2),
          type: file.type,
          uploadedAt: new Date().toLocaleDateString(),
          filename: result.filename,
          status: "verified",
        },
      }
      setDocuments(newDocuments)
      onUpdate(newDocuments)
    } catch (error) {
      setUploadErrors({
        ...uploadErrors,
        [docType]: "Failed to upload file",
      })
    } finally {
      setUploading({ ...uploading, [docType]: false })
    }
  }

  const documentTypes = [
    { key: "offerLetter", label: "Offer Letter", required: true },
    { key: "aadhaarCard", label: "Aadhaar Card", required: true },
    { key: "panCard", label: "PAN Card", required: true },
    { key: "educationCerts", label: "Education Certificates", required: true },
    { key: "experienceLetters", label: "Experience Letters", required: false },
    { key: "photograph", label: "Photograph", required: true },
  ]

  return (
    <div className="form-card">
      <h2>Document Upload</h2>
      <p className="section-description">Please upload the required documents</p>

      <div className="document-grid">
        {documentTypes.map((doc) => (
          <div key={doc.key} className="upload-card">
            <div className="upload-header">
              <h4>{doc.label}</h4>
              {doc.required && <span className="*">*</span>} 
            </div>

            {documents[doc.key] ? (
              <div className="uploaded-file">
                <div className="file-icon">✓</div>
                <div className="file-info">
                  <p className="file-name">{documents[doc.key].name}</p>
                  <p className="file-meta">
                    {documents[doc.key].size} KB • {documents[doc.key].uploadedAt}
                  </p>
                  <p className="file-status">Uploaded</p>
                </div>
                <button
                  className="btn-small btn-danger"
                  onClick={() => {
                    const updated = { ...documents }
                    delete updated[doc.key]
                    setDocuments(updated)
                    onUpdate(updated)
                  }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className={`upload-input ${uploading[doc.key] ? "loading" : ""}`}>
                <span className="upload-icon">{uploading[doc.key] ? "⏳" : "+"}</span>
                <span className="upload-text">{uploading[doc.key] ? "Uploading..." : "Click to upload"}</span>
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, doc.key)}
                  accept=".pdf,.jpg,.jpeg,.png"
                  disabled={uploading[doc.key]}
                  style={{ display: "none" }}
                />
              </label>
            )}
            {uploadErrors[doc.key] && <div className="upload-error">{uploadErrors[doc.key]}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default DocumentUpload
