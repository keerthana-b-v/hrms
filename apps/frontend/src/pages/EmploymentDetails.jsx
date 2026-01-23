"use client"

import { useState, useEffect } from "react"

function EmploymentDetails({ data, onUpdate, managers, loadingManagers }) {
  // Ensure data exists
  const safeData = data || {};

  const handleChange = (e) => {
    const { name, value } = e.target
    onUpdate({ [name]: value })
  }

  return (
    <div className="form-card">
      <h2>Employment Details</h2>
      <p className="section-description">Please provide your employment information</p>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="employeeId">Employee ID</label>
          <input type="text" id="employeeId" name="employeeId" value={safeData.employeeId || ''} disabled />
          <span className="field-note">Auto-generated</span>
        </div>

        <div className="form-group">
          <label htmlFor="department">Department *</label>
          <select 
            id="department" 
            name="department" 
            value={safeData.department || ''} 
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            <option value="HR">HR</option>
            <option value="Tech">Tech</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="Finance">Finance</option>
            <option value="Operations">Operations</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="designation">Designation *</label>
          <input
            type="text"
            id="designation"
            name="designation"
            value={safeData.designation || ''}
            onChange={handleChange}
            placeholder="e.g., Senior Developer"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="reportingManager">Reporting Manager *</label>
          <select
            id="reportingManager"
            name="reportingManager"
            value={safeData.reportingManager || ''}
            onChange={handleChange}
            required
            disabled={loadingManagers}
          >
            <option value="">{loadingManagers ? "Loading..." : "Select Manager"}</option>
            <option value="manager1">John Smith</option>
            <option value="manager2">Sarah Johnson</option>
            <option value="manager3">Michael Brown</option>
            {managers && managers.map(m => (
                 <option key={m.id} value={m.name}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="doj">Date of Joining *</label>
          <input 
            type="date" 
            id="doj" 
            name="doj" 
            value={safeData.doj || ''} 
            onChange={handleChange} 
            required 
          />
        </div>

        <div className="form-group">
          <label htmlFor="workMode">Work Mode *</label>
          <select id="workMode" name="workMode" value={safeData.workMode || ''} onChange={handleChange} required>
            <option value="">Select Work Mode</option>
            <option value="office">Office</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="employmentType">Employment Type *</label>
          <select
            id="employmentType"
            name="employmentType"
            value={safeData.employmentType || ''}
            onChange={handleChange}
            required
          >
            <option value="">Select Type</option>
            <option value="permanent">Permanent</option>
            <option value="contract">Contract</option>
            <option value="intern">Intern</option>
          </select>
        </div>
      </div>
    </div>
  )
}

export default EmploymentDetails
