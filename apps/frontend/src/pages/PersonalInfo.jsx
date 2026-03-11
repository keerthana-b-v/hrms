"use client"

import { useState, useEffect } from "react"

function PersonalInfo({ data, onUpdate, lockedFields = [] }) {
    // Ensure data exists
    const safeData = data || {};

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        const updatedValue = type === "checkbox" ? checked : value

        let updates = { [name]: updatedValue }

        // Logic for same address
        if (name === "sameAddress" && checked) {
            updates.permanentAddress = safeData.currentAddress || ""
        }

        onUpdate(updates)
    }

    const isLocked = (fieldName) => lockedFields.includes(fieldName);

    return (
        <div className="form-card">
            <h2>Personal Information</h2>
            <p className="section-description">Please provide your personal details</p>

            <div className="form-grid">
                <div className="form-group full-width">
                    <label htmlFor="fullName">Full Name * {isLocked('fullName') && <span title="Locked by Admin" style={{cursor:'help', fontSize:'12px'}}>🔒</span>}</label>
                    <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={safeData.fullName || ''}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        disabled={isLocked('fullName')}
                        style={isLocked('fullName') ? {background: '#f8fafc', color: '#64748b'} : {}}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="dob">Date of Birth *</label>
                    <input
                        type="date"
                        id="dob"
                        name="dob"
                        value={safeData.dob || ''}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="gender">Gender</label>
                    <select id="gender" name="gender" value={safeData.gender || ''} onChange={handleChange}>
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="maritalStatus">Marital Status</label>
                    <select id="maritalStatus" name="maritalStatus" value={safeData.maritalStatus || ''} onChange={handleChange}>
                        <option value="">Select Status</option>
                        <option value="single">Single</option>
                        <option value="married">Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="mobile">Mobile Number *</label>
                    <input
                        type="tel"
                        id="mobile"
                        name="mobile"
                        value={safeData.mobile || ''}
                        onChange={handleChange}
                        placeholder="10-digit mobile number"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email Address *</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={safeData.email || ''}
                        onChange={handleChange}
                        placeholder="your.email@example.com"
                        required
                    />
                </div>

                <div className="form-group full-width">
                    <label htmlFor="currentAddress">Current Address *</label>
                    <textarea
                        id="currentAddress"
                        name="currentAddress"
                        value={safeData.currentAddress || ''}
                        onChange={handleChange}
                        placeholder="Enter your current address"
                        rows="3"
                        required
                    ></textarea>
                </div>

                <div className="form-group full-width">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name="sameAddress"
                            checked={safeData.sameAddress || false}
                            onChange={handleChange}
                        />
                        <span>Same as current address</span>
                    </label>
                </div>

                {!safeData.sameAddress && (
                    <div className="form-group full-width">
                        <label htmlFor="permanentAddress">Permanent Address *</label>
                        <textarea
                            id="permanentAddress"
                            name="permanentAddress"
                            value={safeData.permanentAddress || ''}
                            onChange={handleChange}
                            placeholder="Enter your permanent address"
                            rows="3"
                            required
                        ></textarea>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PersonalInfo
