"use client"

import { useState, useEffect } from "react"

function EmploymentDetails({ data, onUpdate, departments = [], jobTitles = [], managers = [], loadingData = false, lockedFields = [] }) {
  // Ensure data exists
  const safeData = data || {};

  // Auto-generate employeeId if missing
  useEffect(() => {
    if (!safeData.employeeId) {
      const newId = "EMP-" + Math.random().toString(36).substr(2, 9).toUpperCase();
      onUpdate({ employeeId: newId });
    }
  }, []); 

  const handleChange = (e) => {
    const { name, value } = e.target
    onUpdate({ [name]: value })
  }

  const isLocked = (name) => (lockedFields || []).includes(name);

  return (
    <div className="form-card">
      <h2>Employment Details</h2>
      <p className="section-description">Please provide your employment information</p>

      {loadingData && <p style={{fontSize: '12px', color: '#64748b', textAlign: 'center'}}>Loading latest company metadata...</p>}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="employeeId">Employee ID</label>
          <input type="text" id="employeeId" name="employeeId" value={safeData.employeeId || ''} disabled />
          <span className="field-note">Auto-generated</span>
        </div>

        <div className="form-group">
          <label htmlFor="department">Department * {isLocked('department') && <span title="Locked by Admin">🔒</span>}</label>
          <select 
            id="department" 
            name="department" 
            value={safeData.department || ''} 
            onChange={handleChange} 
            required
            disabled={isLocked('department')}
            style={isLocked('department') ? {background: '#f8fafc', color: '#64748b'} : {}}
          >
            <option value="">Select Department</option>
            {departments.map(d => (
                <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="designation">Designation * {isLocked('designation') && <span title="Locked by Admin">🔒</span>}</label>
          <select 
            id="designation" 
            name="designation" 
            value={safeData.designation || ''} 
            onChange={handleChange} 
            required
            disabled={isLocked('designation')}
            style={isLocked('designation') ? {background: '#f8fafc', color: '#64748b'} : {}}
          >
            <option value="">Select Designation</option>
            {jobTitles.map(jt => (
                <option key={jt.id} value={jt.name}>{jt.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="reportingManager">Reporting Manager * {isLocked('reportingManager') && <span title="Locked by Admin">🔒</span>}</label>
          <select
            id="reportingManager"
            name="reportingManager"
            value={safeData.reportingManager || ''}
            onChange={handleChange}
            required
            disabled={isLocked('reportingManager')}
            style={isLocked('reportingManager') ? {background: '#f8fafc', color: '#64748b'} : {}}
          >
            <option value="">Select Manager</option>
            {managers.map(m => (
                <option key={m.id} value={m.name}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="doj">Date of Joining * {isLocked('doj') && <span title="Locked by Admin">🔒</span>}</label>
          <input 
            type="date" 
            id="doj" 
            name="doj" 
            value={safeData.doj || ''} 
            onChange={handleChange} 
            required 
            disabled={isLocked('doj')}
            style={isLocked('doj') ? {background: '#f8fafc', color: '#64748b'} : {}}
          />
        </div>

        <div className="form-group">
          <label htmlFor="workMode">Work Mode</label>
          <select id="workMode" name="workMode" value={safeData.workMode || ''} onChange={handleChange}>
            <option value="">Select Work Mode</option>
            <option value="office">In-Office</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="employmentType">Employment Type</label>
          <select
            id="employmentType"
            name="employmentType"
            value={safeData.employmentType || ''}
            onChange={handleChange}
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
