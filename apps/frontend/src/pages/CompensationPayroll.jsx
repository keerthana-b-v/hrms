"use client"

import { useState, useEffect } from "react"

function CompensationPayroll({ data, onUpdate }) {
  // Ensure data exists
  const safeData = data || {};

  const handleChange = (e) => {
    const { name, value } = e.target
    onUpdate({ [name]: value })
  }

  return (
    <div className="form-card">
      <h2>Compensation & Payroll</h2>
      <p className="section-description">Please provide your banking and payroll information</p>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="ctc">Annual CTC (Salary) *</label>
          <input
            type="text"
            id="ctc"
            name="ctc"
            value={safeData.ctc ? `₹${Number(safeData.ctc).toLocaleString()}` : 'Negotiated'}
            disabled
            style={{ background: '#f8fafc', fontWeight: '700', color: '#1e293b' }}
          />
          <small style={{ color: '#64748b' }}>As per initial offer</small>
        </div>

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
