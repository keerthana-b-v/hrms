
import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import PersonalInfo from "./PersonalInfo"
import EmploymentDetails from "./EmploymentDetails"
import CompensationPayroll from "./CompensationPayroll"
import DocumentUpload from "./DocumentUpload"
import EmergencyContact from "./EmergencyContact"
import "../styles/OnboardingForm.css"
import Sidebar from "../components/Sidebar"
import { getToken, getUserInfo, logout } from "../utils/auth"
import "./HR/Dashboard.css" // Reuse styles
import { FaBell } from "react-icons/fa"
import OnboardingReview from "./OnboardingReview"

function OnboardingForm() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)
  
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [employeeId, setEmployeeId] = useState(null)
  const [managers, setManagers] = useState([]);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [allJobTitles, setAllJobTitles] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  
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
  const [lockedFields, setLockedFields] = useState([]);

  const isStepLocked = (step) => {
      if (step === 6) return false;
      if (!rejectedSections || rejectedSections.length === 0) return false; 
      const SECTIONS = ["Personal Information", "Employment Details", "Compensation & Payroll", "Documents", "Emergency Contact"];
      const name = SECTIONS[step-1];
      return !rejectedSections.includes(name);
  }

  useEffect(() => {
    const u = getUserInfo();
    if (u) {
        setCurrentUser(u);
        // Redirect if already onboarded
        const status = u.onboarding_status?.toLowerCase();
        if (status === 'completed' || status === 'approved') {
            navigate('/emp/dashboard', { replace: true });
        }
    }

    const fetchProgress = async () => {
       try {
         const token = getToken();
 
         const res = await fetch("http://localhost:5000/api/onboarding/progress", {
           headers: { Authorization: `Bearer ${token}` }
         });
         const data = await res.json();
 
         setLockedFields(data.data?.lockedFields || []);

         if (data.success && data.data) {
             setFormData(prev => {
                return {
                    ...prev,
                    personalInfo: { ...prev.personalInfo, ...data.data.personalInfo },
                    employmentDetails: { ...prev.employmentDetails, ...data.data.employmentDetails },
                    compensationPayroll: { ...prev.compensationPayroll, ...data.data.compensationPayroll },
                    documents: { ...prev.documents, ...data.data.documents },
                    emergencyContact: { ...prev.emergencyContact, ...data.data.emergencyContact }
                };
             });

              if(data.profile_status === 'changes_requested' || data.profile_status === 'returned' || data.profile_status === 'rejected') {
                   let rawComments = data.hr_comments;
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
                   console.log("SETTING REJECTED SECTIONS:", finalSections);
                   setRejectedSections(finalSections);
              }
         }
       } catch (e) {
         console.error("ERROR FETCHING PROGRESS:", e);
       }
    };
      fetchProgress();

      const fetchMetadata = async () => {
         setLoadingData(true);
         try {
           const [deptRes, jtRes, mgrRes] = await Promise.all([
             fetch("http://localhost:5000/departments"),
             fetch("http://localhost:5000/api/job_titles"),
             fetch("http://localhost:5000/api/managers")
           ]);
           const depts = await deptRes.json();
           const jts = await jtRes.json();
           const mgrs = await mgrRes.json();

           if (depts.success) setDepartments(depts.departments);
           if (Array.isArray(jts)) setAllJobTitles(jts);
           if (mgrs.success) setManagers(mgrs.managers);
         } catch (e) {
           console.error("Error fetching onboarding metadata:", e);
         } finally {
           setLoadingData(false);
         }
      };
      fetchMetadata();
  }, []);

  useEffect(() => {
     if (rejectedSections.length > 0) {
         const SECTIONS = ["Personal Information", "Employment Details", "Compensation & Payroll", "Documents", "Emergency Contact"];
         const idx = SECTIONS.findIndex(s => rejectedSections.includes(s));
         if (idx !== -1) {
             console.log("Auto-jumping to editable section:", SECTIONS[idx]);
             setCurrentStep(idx + 1);
         }
     }
  }, [rejectedSections]);

  const handleUpdateFormData = (section, data) => {
    setFormData({
      ...formData,
      [section]: { ...formData[section], ...data },
    })
  }

  const validateStep = (step) => {
    const { personalInfo, employmentDetails, compensationPayroll, documents, emergencyContact } = formData;
    if (step === 1) {
        if (!personalInfo.fullName || !personalInfo.email || !personalInfo.mobile || !personalInfo.currentAddress || !personalInfo.permanentAddress || !personalInfo.dob) 
            return "Please fill all required personal fields.";
    }
    return null;
  }

  const handleNext = () => {
    if (!isStepLocked(currentStep)) {
        const error = validateStep(currentStep);
        if (error) {
            setSubmitError(error);
            setTimeout(() => setSubmitError(null), 3000);
            return;
        }
    }
    setSubmitError(null);
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const token = getToken();
      const response = await fetch("http://localhost:5000/api/onboarding/submit", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });
      const resData = await response.json();
      
      if (!resData.success) throw new Error(resData.message);
      
      setEmployeeId(resData.employee_id)
      setSubmitSuccess(true)
    } catch (error) {
      setSubmitError(error.message || "Failed to submit onboarding")
    } finally {
      setIsSubmitting(false)
    }
  }

  const userInitials = currentUser?.full_name ? currentUser.full_name.split(" ").map(n => n[0]).join("").toUpperCase() : "U";

  return (
    <>
      <Sidebar onLogout={logout} />
      
      <div className="dashboard-container">
        <header className="emp-topbar">
          <div className="topbar-left">
            <h2 className="page-title">Employee Onboarding</h2>
            <span className="page-subtitle">Complete your profile setup</span>
          </div>
          <div className="topbar-right">
            <div className="user-chip">
              <div className="user-text">
                <span className="user-fullname">{currentUser?.full_name}</span>
                <span className="user-job_title">{currentUser?.job_title}</span>
              </div>
              <div className="user-avatar">{userInitials}</div>
            </div>
          </div>
        </header>

        <div style={{ padding: "20px", display: "flex", justifyContent: "center" }}>
            
            {submitSuccess ? (
                <div className="submission-success">
                    <div className="success-card">
                    <div className="success-icon">✓</div>
                    <h2>Onboarding Submitted Successfully!</h2>
                    <p>Employee ID: <strong>{employeeId}</strong></p>
                    <p>Your onboarding details have been submitted to HR.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/emp/dashboard')}>
                        Go to Dashboard
                    </button>
                    </div>
                </div>
            ) : (
                <div className="onboarding-form" style={{ maxWidth: "1000px", width: "100%", margin: "0" }}>
                
 

                <div className="form-progress">
                    <div className="progress-steps">
                    {[1, 2, 3, 4, 5, 6].map((step) => (
                        <div
                        key={step}
                        className={`progress-step ${currentStep >= step ? "active" : ""} ${currentStep === step ? "current" : ""}`}
                        >
                        <span className="step-number">{step}</span>
                        <span className="step-label">
                            {step === 1 && "Personal"}
                            {step === 2 && "Employment"}
                            {step === 3 && "Compensation"}
                            {step === 4 && "Documents"}
                            {step === 5 && "Emergency"}
                            {step === 6 && "Review"}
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
                    <div id="action-required-banner" style={{background: '#f0fdf4', padding: '10px', fontSize: '13px', margin: '0 0 15px', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '6px', display:'block'}}>
                        <strong>Action Required:</strong> Only the following sections are editable: <b>{rejectedSections.join(', ')}</b>. All others are locked.
                    </div>
                )}

                {submitError && (
                    <div className="error-banner">
                    <span>{submitError}</span>
                    <button onClick={() => setSubmitError(null)}>×</button>
                    </div>
                )}

                <div className="form-section" style={{position:'relative'}}>
                    {isStepLocked(currentStep) && (
                        <div className="locked-overlay" style={{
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
                        {currentStep === 1 && (
                        <PersonalInfo 
                            data={formData.personalInfo} 
                            onUpdate={(data) => handleUpdateFormData("personalInfo", data)} 
                            lockedFields={lockedFields}
                        />
                        )}
                        {currentStep === 2 && (
                        <EmploymentDetails
                            data={formData.employmentDetails}
                            onUpdate={(data) => handleUpdateFormData("employmentDetails", data)}
                            managers={managers}
                            departments={departments}
                            jobTitles={allJobTitles.filter(jt => {
                                if (!formData.employmentDetails.department) return true;
                                const dept = departments.find(d => d.name === formData.employmentDetails.department);
                                return dept ? jt.department_id === dept.id : true;
                            })}
                            loadingData={loadingData}
                            lockedFields={lockedFields}
                        />
                        )}
                        {currentStep === 3 && (
                        <CompensationPayroll
                            data={formData.compensationPayroll}
                            onUpdate={(data) => handleUpdateFormData("compensationPayroll", data)}
                        />
                        )}
                        {currentStep === 4 && (
                        <DocumentUpload data={formData.documents} onUpdate={(data) => handleUpdateFormData("documents", data)} />
                        )}
                        {currentStep === 5 && (
                        <EmergencyContact
                            data={formData.emergencyContact}
                            onUpdate={(data) => handleUpdateFormData("emergencyContact", data)}
                        />
                        )}
                        {currentStep === 6 && (
                        <OnboardingReview 
                            formData={formData} 
                            onEditStep={(step) => setCurrentStep(step)} 
                            onSubmit={handleSubmit}
                            isSubmitting={isSubmitting}
                        />
                        )}
                    </fieldset>
                </div>

                <div className="form-actions">
                    {currentStep > 1 && currentStep < 6 && (
                    <button className="btn btn-secondary" onClick={handlePrevious} disabled={isSubmitting}>
                        Previous
                    </button>
                    )}
                    
                    {currentStep === 6 && (
                        <button className="btn btn-secondary" onClick={handlePrevious} disabled={isSubmitting}>
                            Back to Edit
                        </button>
                    )}

                    {currentStep < 6 && (
                    <button className="btn btn-primary" onClick={handleNext} disabled={isSubmitting}>
                        Next
                    </button>
                    )}
                </div>
                </div>
            )}
        </div>
      </div>
    </>
  )
}

export default OnboardingForm
