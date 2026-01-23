"use client"

import { useState, useEffect } from "react"

function CompensationPayroll({ data, onUpdate }) {
  // Ensure data exists
  const safeData = data || {};

  const handleChange = (e) => {
    const { name, value } = e.target
    
    // Validation logic
    if (name === "accountNumber") {
        if (!/^\d*$/.test(value)) return;
    } else if (name === "bankName") {
        if (!/^[a-zA-Z\s]*$/.test(value)) return;
    }

    onUpdate({ [name]: value })
  }

  const validateIFSC = (ifsc) => {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/
    return ifscRegex.test(ifsc)
  }

  const validatePAN = (pan) => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
    return panRegex.test(pan)
  }

  return (
    <div className="form-card">
      <h2>Compensation & Payroll</h2>
      <p className="section-description">Please provide your banking and payroll information</p>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="bankName">Bank Name *</label>
          <input
            type="text"
            id="bankName"
            name="bankName"
            value={safeData.bankName || ''}
            onChange={handleChange}
            placeholder="e.g., HDFC Bank"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="accountNumber">Account Number *</label>
          <input
            type="text"
            id="accountNumber"
            name="accountNumber"
            value={safeData.accountNumber || ''}
            onChange={handleChange}
            placeholder="Enter account number"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="ifsc">IFSC Code *</label>
          <input
            type="text"
            id="ifsc"
            name="ifsc"
            value={safeData.ifsc || ''}
            onChange={handleChange}
            placeholder="e.g., HDFC0000001"
            required
          />
          {safeData.ifsc && !validateIFSC(safeData.ifsc) && <span className="error-text">Invalid IFSC format</span>}
        </div>

        <div className="form-group">
          <label htmlFor="pan">PAN Number *</label>
          <input
            type="text"
            id="pan"
            name="pan"
            value={safeData.pan || ''}
            onChange={handleChange}
            placeholder="e.g., ABCDE1234F"
            required
          />
          {safeData.pan && !validatePAN(safeData.pan) && <span className="error-text">Invalid PAN format</span>}
        </div>

        <div className="form-group">
          <label htmlFor="uan">UAN (Optional)</label>
          <input
            type="text"
            id="uan"
            name="uan"
            value={safeData.uan || ''}
            onChange={handleChange}
            placeholder="Enter UAN if available"
          />
        </div>

        <div className="form-group">
          <label htmlFor="esic">ESIC (Optional)</label>
          <input
            type="text"
            id="esic"
            name="esic"
            value={safeData.esic || ''}
            onChange={handleChange}
            placeholder="Enter ESIC if applicable"
          />
        </div>
      </div>
    </div>
  )
}

export default CompensationPayroll
