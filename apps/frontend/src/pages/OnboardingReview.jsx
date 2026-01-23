
import React from 'react';


function OnboardingReview({ formData = {}, onEditStep, onSubmit, isSubmitting, readOnly = false, hrMode = false, onSectionAction }) {
  const { personalInfo = {}, employmentDetails = {}, compensationPayroll = {}, documents = {}, emergencyContact = {} } = formData;
  
  const [sectionStatus, setSectionStatus] = React.useState({});

  const handleSecAction = (title, action) => {
      let comment = "";
      if (action === 'reject') {
          comment = window.prompt(`Reason for rejecting ${title}?`);
          if (!comment) return;
      }
      setSectionStatus(prev => ({...prev, [title]: action}));
      if(onSectionAction) onSectionAction(title, action, comment);
  };

  const Section = ({ title, step, children }) => (
    <div className="review-section" style={{ 
        marginBottom: "20px", borderBottom: "1px solid #eee", paddingBottom: "15px",
        background: sectionStatus[title] === 'reject' ? '#fff1f2' : (sectionStatus[title] === 'approve' ? '#f0fdf4' : 'transparent'),
        padding: "15px", borderRadius: "8px"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <h3 style={{ fontSize: "16px", color: "#1e3a8a", margin: 0 }}>
            {title}
            {sectionStatus[title] && <span style={{fontSize:'12px', marginLeft:'10px', textTransform:'uppercase', color: sectionStatus[title]==='approve'?'green':'red'}}>({sectionStatus[title]})</span>}
        </h3>
        
        {hrMode ? (
            <div style={{display:'flex', gap:'8px'}}>
                 <button onClick={()=>handleSecAction(title, 'approve')} className="btn-tiny-approve" style={{color:'green', border:'1px solid green', background:'white', borderRadius:'4px', padding:'2px 8px', cursor:'pointer', fontSize:'11px'}}>✓ Approve</button>
                 <button onClick={()=>handleSecAction(title, 'reject')} className="btn-tiny-reject" style={{color:'red', border:'1px solid red', background:'white', borderRadius:'4px', padding:'2px 8px', cursor:'pointer', fontSize:'11px'}}>✕ Reject</button>
            </div>
        ) : (
            !readOnly && (
            <button 
                onClick={() => onEditStep(step)} 
                className="btn-text"
                style={{ color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontSize: "13px" }}
            >
                Edit
            </button>
            )
        )}
      </div>
      <div className="review-content" style={{ fontSize: "13px", color: "#334155" }}>
        {children}
      </div>
    </div>
  );

  const Field = ({ label, value }) => (
    <div style={{ marginBottom: "5px", display: "grid", gridTemplateColumns: "150px 1fr" }}>
      <span style={{ color: "#64748b", fontWeight: "500" }}>{label}:</span>
      <span style={{ fontWeight: "500" }}>{value || "-"}</span>
    </div>
  );

  return (
    <div className="form-card">
      {!readOnly && <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Review Your Details</h2>}
      
      <Section title="Personal Information" step={1}>
        <Field label="Full Name" value={personalInfo.fullName} />
        <Field label="Email" value={personalInfo.email} />
        <Field label="Mobile" value={personalInfo.mobile} />
        <Field label="DOB" value={personalInfo.dob} />
        <Field label="Gender" value={personalInfo.gender} />
        <Field label="Marital Status" value={personalInfo.maritalStatus} />
        <Field label="Current Address" value={personalInfo.currentAddress} />
        <Field label="Permanent Address" value={personalInfo.permanentAddress} />
      </Section>

      <Section title="Employment Details" step={2}>
        <Field label="Department" value={employmentDetails.department} />
        <Field label="Designation" value={employmentDetails.designation} />
        <Field label="Reporting Manager" value={employmentDetails.reportingManager} />
        <Field label="Date of Joining" value={employmentDetails.doj} />
        <Field label="Work Mode" value={employmentDetails.workMode} />
        <Field label="Employment Type" value={employmentDetails.employmentType} />
      </Section>

      <Section title="Compensation & Payroll" step={3}>
        <Field label="Bank Name" value={compensationPayroll.bankName} />
        <Field label="Account Number" value={compensationPayroll.accountNumber} />
        <Field label="IFSC Code" value={compensationPayroll.ifsc} />
        <Field label="PAN Number" value={compensationPayroll.pan} />
        <Field label="UAN" value={compensationPayroll.uan} />
        <Field label="ESIC" value={compensationPayroll.esic} />
      </Section>

      <Section title="Documents" step={4}>
         {Object.entries(documents).map(([key, doc]) => {
            // Helper to format key (aadhaarCard -> Aadhaar Card)
            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            const fileUrl = doc.filename ? `http://localhost:5000/api/onboarding/files/${doc.filename}` : "#";

            return (
                <div key={key} style={{ marginBottom: "8px" }}>
                   <div style={{ display: "grid", gridTemplateColumns: "150px 1fr", alignItems: "center" }}>
                        <span style={{ color: "#64748b", fontWeight: "500" }}>{label}:</span>
                        <a 
                            href={fileUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ 
                                display: "flex", 
                                alignItems: "center", 
                                gap: "8px", 
                                textDecoration: "none",
                                color: "#3b82f6",
                                fontSize: "13px"
                            }}
                        >
                            <span style={{ color: "#10b981", fontSize: "14px" }}>✓</span>
                            <span style={{ textDecoration: "underline" }}>{doc.name}</span>
                        </a>
                   </div>
                </div>
            );
         })}
         {Object.keys(documents).length === 0 && <span style={{ color: "#94a3b8" }}>No documents uploaded</span>}
      </Section>

      <Section title="Emergency Contact" step={5}>
        <h4 style={{ fontSize: "14px", margin: "10px 0 5px" }}>Primary</h4>
        <Field label="Name" value={emergencyContact.primaryName} />
        <Field label="Relationship" value={emergencyContact.primaryRelationship} />
        <Field label="Contact" value={emergencyContact.primaryContact} />
        
        {emergencyContact.alternateName && (
            <>
                <h4 style={{ fontSize: "14px", margin: "10px 0 5px" }}>Secondary</h4>
                <Field label="Name" value={emergencyContact.alternateName} />
                <Field label="Relationship" value={emergencyContact.alternateRelationship} />
                <Field label="Contact" value={emergencyContact.alternateContact} />
            </>
        )}
      </Section>

      {!readOnly && (
      <div style={{ marginTop: "30px", padding: "15px", background: "#f8fafc", borderRadius: "8px" }}>
        <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "15px" }}>
            By submitting this form, you declare that the information provided above is true and correct to the best of your knowledge.
        </p>
        <button 
            className="btn btn-primary" 
            style={{ width: "100%", padding: "12px", fontSize: "16px" }}
            onClick={onSubmit}
            disabled={isSubmitting}
        >
            {isSubmitting ? "Submitting Application..." : "Confirm & Submit"}
        </button>
      </div>
      )}
    </div>
  );
}

export default OnboardingReview;
