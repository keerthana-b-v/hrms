import React, { useState, useEffect } from "react"
import PersonalInfo from "./PersonalInfo"
import EmploymentDetails from "./EmploymentDetails"
import CompensationPayroll from "./CompensationPayroll"
import DocumentUpload from "./DocumentUpload"
import EmergencyContact from "./EmergencyContact"
import * as apiClient from "../../../services/api"
import "../styles/OnboardingForm.css"

function OnboardingForm({ currentUser }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [employeeId, setEmployeeId] = useState(null)
  
  const [formData, setFormData] = useState({
    personalInfo: {},
    employmentDetails: {},
    compensationPayroll: {},
    documents: {},
    emergencyContact: {},
  })

  // Locking Logic State
  const [rejectedSections, setRejectedSections] = useState([]);
  const [hrMessage, setHrMessage] = useState("");
  const [debugRaw, setDebugRaw] = useState(null);

  useEffect(() => {
    const load = async () => {
        try {
           console.log("Fetching onboarding progress...");
           const res = await apiClient.getOnboardingProgress();
           console.log("Progress Data:", res);
           setDebugRaw(res);

           if(res.success) {
               if(res.data) setFormData(prev => ({...prev, ...res.data}));
               
               // STRICT LOCKING LOGIC
               // Only apply locks if status is 'changes_requested' (Returned)
               if(res.profile_status === 'changes_requested' || res.profile_status === 'returned' || res.profile_status === 'rejected') {
                   let rawComments = res.hr_comments;
                   let finalSections = [];

                   if(rawComments) {
                       if(typeof rawComments === 'object') {
                           finalSections = Array.isArray(rawComments.sections) ? rawComments.sections : [];
                           setHrMessage(rawComments.text || "");
                       } else {
                           try {
                               const parsed = JSON.parse(rawComments);
                               finalSections = Array.isArray(parsed.sections) ? parsed.sections : [];
                               setHrMessage(parsed.text || rawComments);
                           } catch(e) {
                               setHrMessage(rawComments);
                           }
                       }
                   }
                   
                   console.log("Parsed Rejected Sections:", finalSections);
                   setRejectedSections(finalSections);
               }
           }
        } catch(e){
            console.error(e);
            setDebugRaw({error: e.toString()});
        }
    };
    load();
}, []);

  const isStepLocked = (step) => {
      // Logic: 
      // 1. If rejectedSections is empty, usually we allow editing ALL (Draft mode)
      // 2. But if status is 'returned' and rejectedSections is empty (Parsing error?), we might want to be careful.
      //    For now, standard logic: If list exists, lock items NOT in list.
      if (!rejectedSections || rejectedSections.length === 0) return false; 
      
      const SECTIONS = ["Personal Information", "Employment Details", "Compensation & Payroll", "Documents", "Emergency Contact"];
      const name = SECTIONS[step-1];
      
      // If the section name is present in rejectedSections, it is EDITABLE (Not Locked).
      // So return FALSE.
      // If it is NOT present, it is APPROVED (Locked). Return TRUE.
      return !rejectedSections.includes(name);
  }

  const handleUpdateFormData = (section, data) => {
    setFormData({
      ...formData,
      [section]: { ...formData[section], ...data },
    })
  }

  const handleNext = () => {
    // Validation for Step 3: Compensation
    if (currentStep === 3) {
      const comp = formData.compensationPayroll || {};
      // Check required fields
      if (!comp.accountNumber || !comp.bankName || !comp.ifsc || !comp.pan) {
        setSubmitError("Please fill all required Compensation & Payroll fields.");
        return;
      }
      
      // Basic format validation check (re-using logic from child would be better, but quick check here)
      if (!/^\d*$/.test(comp.accountNumber)) {
          setSubmitError("Account Number must contain only digits.");
          return;
      }
    }

    // Validation for Step 4: Documents
    if (currentStep === 4) {
      const docs = formData.documents || {};
      const requiredDocs = ["offerLetter", "aadhaarCard", "panCard", "educationCerts", "photograph"];
      const missing = requiredDocs.filter(key => 
          !docs[key] || !docs[key].status || docs[key].status !== 'verified'
      );
      
      if (missing.length > 0) {
        setSubmitError(`Please upload and verify required documents.`);
        return;
      }
    }
    
    // Clear error if proceeding
    setSubmitError(null);

    if (currentStep < 5) setCurrentStep(currentStep + 1)
  }

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const response = await apiClient.submitOnboarding(formData)
      setEmployeeId(response.employee_id)
      setSubmitSuccess(true)
    } catch (error) {
      setSubmitError(error.message || "Failed to submit onboarding")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitSuccess) {
    return (
      <div className="submission-success">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h2>Onboarding Submitted Successfully!</h2>
          <p>Employee ID: <strong>{employeeId}</strong></p>
          <p>Your onboarding form has been submitted to HR.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Start New Submission</button>
        </div>
      </div>
    )
  }

  return (
    <div className="onboarding-form">
      {/* DEBUG BANNER FOR USER DIAGNOSIS */}
      <div style={{background:'#eee', padding:'10px', fontSize:'11px', marginBottom:'15px', borderBottom:'1px solid #ccc', fontFamily:'monospace', display:'block'}}>
         <strong>CURRENT USER:</strong> {currentUser?.full_name || "Unknown"} (ID: {currentUser?.id})<br/>
         <strong>STATUS:</strong> {debugRaw?.profile_status || "Loading..."} <br/>
         <strong>REJECTED SECTIONS (Should be editable):</strong> {JSON.stringify(rejectedSections)} <br/>
         <strong>RAW RESPONSE:</strong> {JSON.stringify(debugRaw)}
      </div>

      <div className="form-progress">
        <div className="progress-steps">
          {[1, 2, 3, 4, 5].map((step) => (
            <div key={step} className={`progress-step ${currentStep >= step ? "active" : ""} ${currentStep === step ? "current" : ""}`}>
              <span className="step-number">{step}</span>
              <span className="step-label">
                {step === 1 && "Personal"}
                {step === 2 && "Employment"}
                {step === 3 && "Compensation"}
                {step === 4 && "Documents"}
                {step === 5 && "Emergency"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {hrMessage && (
        <div className="error-banner" style={{background: '#fff7ed', color: '#c2410c', borderColor: '#fdba74'}}>
          <span><strong>HR Feedback:</strong> {hrMessage}</span>
          <button onClick={() => setHrMessage(null)}>×</button>
        </div>
      )}
      
      {rejectedSections.length > 0 && (
          <div style={{background: '#f0fdf4', padding: '10px', fontSize: '13px', margin: '0 0 15px', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '6px', display:'block'}}>
              <strong>Action Required:</strong> Only the following sections are editable: <b>{rejectedSections.join(', ')}</b>. <br/>
              All other sections are approved and locked.
          </div>
      )}

      {submitError && (
        <div className="error-banner">
          <span>Error: {submitError}</span>
          <button onClick={() => setSubmitError(null)}>×</button>
        </div>
      )}

      <div className="form-section" style={{position: 'relative'}}>
        {isStepLocked(currentStep) && (
            <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
                zIndex: 10, background: 'rgba(255,255,255,0.7)', cursor: 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{background:'white', padding:'10px 20px', borderRadius:'20px', boxShadow:'0 4px 10px rgba(0,0,0,0.1)', fontWeight:'bold', color:'#10b981', border: '1px solid #bbf7d0'}}>
                    ✓ Section Approved
                </div>
            </div>
        )}
        
        <fieldset disabled={isStepLocked(currentStep)} style={{border:'none', padding:0, margin:0, minInlineSize: 'auto'}}>
            {currentStep === 1 && <PersonalInfo data={formData.personalInfo} onUpdate={(data) => handleUpdateFormData("personalInfo", data)} />}
            {currentStep === 2 && <EmploymentDetails data={formData.employmentDetails} onUpdate={(data) => handleUpdateFormData("employmentDetails", data)} />}
            {currentStep === 3 && <CompensationPayroll data={formData.compensationPayroll} onUpdate={(data) => handleUpdateFormData("compensationPayroll", data)} />}
            {currentStep === 4 && <DocumentUpload data={formData.documents} onUpdate={(data) => handleUpdateFormData("documents", data)} />}
            {currentStep === 5 && <EmergencyContact data={formData.emergencyContact} onUpdate={(data) => handleUpdateFormData("emergencyContact", data)} />}
        </fieldset>
      </div>

      <div className="form-actions">
        {currentStep > 1 && <button className="btn btn-secondary" onClick={handlePrevious} disabled={isSubmitting}>Previous</button>}
        {currentStep < 5 ? (
          <button className="btn btn-primary" onClick={handleNext} disabled={isSubmitting}>Next</button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Submit"}</button>
        )}
      </div>
    </div>
  )
}

export default OnboardingForm
