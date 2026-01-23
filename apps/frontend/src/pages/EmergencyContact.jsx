"use client"

import { useState, useEffect } from "react"

function EmergencyContact({ data, onUpdate }) {
  // Ensure data exists
  const safeData = data || {};

  const handleChange = (e) => {
    const { name, value } = e.target
    onUpdate({ [name]: value })
  }

  return (
    <div className="form-card">
      <h2>Emergency Contact Information</h2>
      <p className="section-description">Please provide emergency contact details</p>

      <div className="contact-section">
        <h3>Primary Emergency Contact</h3>
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="primaryName">Name *</label>
            <input
              type="text"
              id="primaryName"
              name="primaryName"
              value={safeData.primaryName || ''}
              onChange={handleChange}
              placeholder="Emergency contact name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="primaryRelationship">Relationship *</label>
            <select
              id="primaryRelationship"
              name="primaryRelationship"
              value={safeData.primaryRelationship || ''}
              onChange={handleChange}
              required
            >
              <option value="">Select Relationship</option>
              <option value="spouse">Spouse</option>
              <option value="parent">Parent</option>
              <option value="sibling">Sibling</option>
              <option value="child">Child</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="primaryContact">Contact Number *</label>
            <input
              type="tel"
              id="primaryContact"
              name="primaryContact"
              value={safeData.primaryContact || ''}
              onChange={handleChange}
              placeholder="10-digit contact number"
              required
            />
          </div>
        </div>
      </div>

      <div className="contact-section">
        <h3>Alternate Emergency Contact</h3>
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="alternateName">Name</label>
            <input
              type="text"
              id="alternateName"
              name="alternateName"
              value={safeData.alternateName || ''}
              onChange={handleChange}
              placeholder="Alternative contact name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="alternateRelationship">Relationship</label>
            <select
              id="alternateRelationship"
              name="alternateRelationship"
              value={safeData.alternateRelationship || ''}
              onChange={handleChange}
            >
              <option value="">Select Relationship</option>
              <option value="spouse">Spouse</option>
              <option value="parent">Parent</option>
              <option value="sibling">Sibling</option>
              <option value="child">Child</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="alternateContact">Contact Number</label>
            <input
              type="tel"
              id="alternateContact"
              name="alternateContact"
              value={safeData.alternateContact || ''}
              onChange={handleChange}
              placeholder="10-digit contact number"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmergencyContact
