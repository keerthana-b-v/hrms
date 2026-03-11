import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { logout, getToken, getUserInfo } from "../../utils/auth";
import { FaBell, FaCheck, FaTimes, FaEye, FaSearch, FaFilter, FaFileAlt, FaUserClock, FaChalkboardTeacher, FaUserCheck } from "react-icons/fa";
import "./Dashboard.css"; 
import "../../styles/OnboardingForm.css"; 
import OnboardingReview from "../OnboardingReview";

function HROnboarding() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const user = getUserInfo() || { full_name: "HR Manager", job_title: "Administrator" };
  const initials = user.full_name.split(" ").map(n => n[0]).join("").toUpperCase();

  const [activeTab, setActiveTab] = useState("all");
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Stats - default values
  const [stats, setStats] = useState({
    total_pending: 0,
    docs_pending: 0,
    training_incomplete: 0,
    ready_for_approval: 0
  });

  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchCandidates();
  }, [activeTab]);

  // Handle direct review link from notifications
  useEffect(() => {
    if (routeId && candidates.length > 0) {
      const target = candidates.find(c => String(c.id) === String(routeId));
      if (target) {
        viewDetails(target);
      }
    }
  }, [routeId, candidates]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const token = getToken();
      // Ideally, we would pass the activeTab as a query param if the API supported it
      // For now, we fetch 'pending' endpoint which presumably returns action-needed items.
      // If we need 'approved', we might need a different endpoint. 
      // Assuming 'pending' endpoint returns all relevant active applications.
      const res = await fetch(`http://localhost:5000/api/onboarding/hr/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCandidates(data.data);
        if (data.stats) setStats(data.stats);
      }
    } catch (error) {
       console.error(error);
    } finally {
        setLoading(false);
    }
  };

  // Filter candidates based on activeTab (Client-side filtering for demo purposes)
  // Mapping logic: 'pending' -> 'submitted', 'changes_requested' -> 'returned'/'changes_requested'
  const filteredCandidates = candidates.filter(c => {
      if (activeTab === 'all') return true;
      if (activeTab === 'pending') return c.status === 'submitted' || c.status === 'pending';
      if (activeTab === 'changes_requested') return c.status === 'returned' || c.status === 'changes_requested';
      if (activeTab === 'approved') return c.status === 'approved';
      if (activeTab === 'rejected') return c.status === 'rejected';
      return true;
  });

  const toggleSelectAll = (e) => {
      if (e.target.checked) setSelectedIds(filteredCandidates.map(c => c.id));
      else setSelectedIds([]);
  }

  const toggleSelect = (id) => {
      if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter(i => i !== id));
      else setSelectedIds([...selectedIds, id]);
  }
  
  const handleBulkApprove = async () => {
      if (selectedIds.length === 0) return alert("Select candidates first");
      if (!window.confirm(`Approve ${selectedIds.length} candidates?`)) return;
      
      for (let id of selectedIds) {
          await handleAction(id, 'approve_all');
      }
      setSelectedIds([]);
  }

  const [sectionStatusMap, setSectionStatusMap] = useState({});
  const [negotiatedCTC, setNegotiatedCTC] = useState(0);
  
  const viewDetails = async (candidate) => {
      setSelectedCandidate(candidate);
      setSectionStatusMap({}); // Reset
      setModalLoading(true);
      try {
          const token = getToken();
          const res = await fetch(`http://localhost:5000/api/onboarding/hr/review/${candidate.id}`, {
             headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();
          if(data.success) {
              setReviewData(data.data);
              setNegotiatedCTC(data.data?.compensationPayroll?.ctc || 0);
              // Handle previous rejections
              if (data.previous_rejections && Array.isArray(data.previous_rejections) && data.previous_rejections.length > 0) {
                  const newStatus = {};
                  const STAGES = ["Personal Information", "Employment Details", "Compensation & Payroll", "Documents", "Emergency Contact"];
                  STAGES.forEach(stage => {
                      if (!data.previous_rejections.includes(stage)) {
                          newStatus[stage] = 'approve';
                      }
                  });
                  setSectionStatusMap(newStatus);
              }
          }
      } catch(e) { console.error(e); }
      finally { setModalLoading(false); }
  };
  
  const closeModal = () => {
      setSelectedCandidate(null);
      setReviewData(null);
      setSectionStatusMap({});
      if (routeId) navigate("/hr/onboarding");
  }

  const handleAction = async (id, action) => {
      const rejectedSections = Object.keys(sectionStatusMap).filter(k => sectionStatusMap[k] === 'reject');
      
      let reason = "";
      if (action === 'reject' || action === 'request_changes') {
           reason = prompt("Enter summary/reason for rejection:");
           if (!reason) return;
      }

      // Logic remains the same...
      try {
          const token = getToken();
          const res = await fetch(`http://localhost:5000/api/onboarding/hr/action`, {
             method: "POST",
             headers: { 
                 "Content-Type": "application/json",
                 Authorization: `Bearer ${token}` 
             },
             body: JSON.stringify({ 
                 user_id: id, 
                 action, 
                 comments: reason,
                 rejected_sections: rejectedSections,
                 ctc: negotiatedCTC
             })
          });
          const data = await res.json();
          if(data.success) {
              if (selectedCandidate && selectedCandidate.id === id) closeModal(); // Close only if single action
              fetchCandidates();
          } else {
              alert("Error: " + data.message);
          }
      } catch(e) { console.error(e); }
  };

  const STAGES = ["Personal Information", "Employment Details", "Compensation & Payroll", "Documents", "Emergency Contact"];
  const isAllApproved = STAGES.every(s => sectionStatusMap[s] === 'approve');
  const hasRejection = Object.values(sectionStatusMap).includes('reject');

  const TABS = [
      { id: 'all', label: 'All Candidates' },
      { id: 'pending', label: 'Pending Review' },
      { id: 'changes_requested', label: 'Changes Requested' },
      { id: 'approved', label: 'Approved' },
      { id: 'rejected', label: 'Rejected' },
      { id: 'waiting', label: 'Waiting for Changes' }
  ];

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container" style={{background: "#f3f4f6", fontFamily: "'Inter', sans-serif"}}>
        
        {/* Header Section */}
        <header className="emp-topbar" style={{background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.3)'}}>
            <div className="topbar-left">
                <h2 className="page-title" style={{background: 'linear-gradient(90deg, #1e293b, #334155)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '24px'}}>Onboarding Management</h2>
                <span className="page-subtitle">Streamline candidate integration and approvals</span>
            </div>
            
            <div className="topbar-right">
                <div className="search-wrapper" style={{boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'}}>
                  <FaSearch style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8'} } />
                  <input type="text" className="search-input" placeholder="Search candidates..." style={{paddingLeft: '36px'}} />
                </div>
                <button className="icon-btn" style={{border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'}}><FaBell /></button>
                <div className="user-chip" style={{border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'}}>
                  <div className="user-text">
                    <span className="user-fullname">{user.full_name}</span>
                    <span className="user-job_title">{user.job_title}</span>
                  </div>
                  <div className="user-avatar" style={{background: 'linear-gradient(135deg, #6366f1, #a855f7)'}}>{initials}</div>
                </div>
            </div>
        </header>

        {/* Stats Section */}
        <section className="stats-row" style={{marginBottom: "30px"}}>
             <StatCard 
                title="Total Pending" 
                value={stats.total_pending} 
                icon={<FaUserClock />} 
                color="blue" 
                sub="Waiting for review"
             />
             <StatCard 
                title="Documents Pending" 
                value={stats.docs_pending} 
                icon={<FaFileAlt />} 
                color="orange" 
                sub="Candidates with outstanding docs"
             />
             <StatCard 
                title="Training Incomplete" 
                value={stats.training_incomplete} 
                icon={<FaChalkboardTeacher />} 
                color="purple" 
                sub="Candidates still in modules"
             />
             <StatCard 
                title="Ready for Approval" 
                value={stats.ready_for_approval} 
                icon={<FaUserCheck />} 
                color="green" 
                sub="Marked for final review"
             />
        </section>

        {/* Main Content Card */}
        <div className="emp-card" style={{
            background: "rgba(255, 255, 255, 0.9)", 
            borderRadius: "16px", 
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.025)",
            border: "1px solid rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(10px)",
            padding: "0"
        }}>
            
            {/* Tabs & Controls */}
            <div style={{
                padding: "20px 24px", 
                borderBottom: "1px solid #f1f5f9", 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center",
                flexWrap: "wrap",
                gap: "16px"
            }}>
                <div className="custom-tabs" style={{display: "flex", gap: "8px", background: "#f1f5f9", padding: "4px", borderRadius: "8px"}}>
                    {TABS.map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: "8px 16px",
                                borderRadius: "6px",
                                border: "none",
                                fontSize: "13px",
                                fontWeight: "600",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                                background: activeTab === tab.id ? "white" : "transparent",
                                color: activeTab === tab.id ? "#0f172a" : "#64748b",
                                boxShadow: activeTab === tab.id ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
                
                <div style={{display: "flex", gap: "10px"}}>
                     <button className="btn-text" onClick={fetchCandidates} style={{display: "flex", alignItems: "center", gap: "6px", color: "#64748b"}}>
                        <span style={{fontSize: "16px"}}>↻</span> Refresh
                     </button>
                     <button className="btn-outline" style={{
                         border: "1px solid #e2e8f0", 
                         background: "white", 
                         padding: "8px 16px", 
                         borderRadius: "8px", 
                         fontSize: "13px", 
                         display: "flex", 
                         alignItems: "center", 
                         gap: "8px",
                         color: "#475569"
                     }}>
                         <FaFilter /> Filter
                     </button>
                </div>
            </div>

            {/* Table */}
            <div style={{padding: "0", overflowX: "auto"}}>
                {loading ? (
                    <div style={{padding: "40px", textAlign: "center", color: "#94a3b8"}}>
                        Loading candidates...
                    </div>
                ) : (
                    <table className="modern-table" style={{width: "100%", borderCollapse: "collapse"}}>
                        <thead style={{background: "#f8fafc"}}>
                            <tr>
                                <th style={{width: "50px", padding: "16px 24px", textAlign: "left"}}>
                                    <input 
                                        type="checkbox" 
                                        onChange={toggleSelectAll} 
                                        checked={filteredCandidates.length > 0 && selectedIds.length === filteredCandidates.length}
                                        style={{cursor: "pointer", width: "16px", height: "16px", borderRadius: "4px"}}
                                    />
                                </th>
                                <th style={{padding: "16px", textAlign: "left", fontSize: "12px", color: "#64748b", fontWeight: "600", textTransform: "uppercase"}}>Details</th>
                                <th style={{padding: "16px", textAlign: "left", fontSize: "12px", color: "#64748b", fontWeight: "600", textTransform: "uppercase"}}>Role Info</th>
                                <th style={{padding: "16px", textAlign: "left", fontSize: "12px", color: "#64748b", fontWeight: "600", textTransform: "uppercase"}}>Date Joined</th>
                                <th style={{padding: "16px", textAlign: "left", fontSize: "12px", color: "#64748b", fontWeight: "600", textTransform: "uppercase"}}>Status</th>
                                <th style={{padding: "16px", textAlign: "right", fontSize: "12px", color: "#64748b", fontWeight: "600", textTransform: "uppercase"}}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCandidates.length === 0 ? (
                                <tr><td colSpan="6" style={{padding: "40px", textAlign: "center", color: "#94a3b8"}}>No {activeTab === 'all' ? '' : activeTab.replace('_', ' ')} applications found</td></tr>
                            ) : filteredCandidates.map((c, index) => (
                                <tr key={c.id} style={{borderBottom: "1px solid #f1f5f9", transition: "background 0.2s"}} className="hover:bg-slate-50">
                                    <td style={{padding: "16px 24px"}}>
                                        <input 
                                            type="checkbox" 
                                            checked={selectedIds.includes(c.id)} 
                                            onChange={() => toggleSelect(c.id)}
                                            style={{cursor: "pointer", width: "16px", height: "16px"}}
                                        />
                                    </td>
                                    <td style={{padding: "16px"}}>
                                        <div className="candidate-info" style={{display: "flex", gap: "12px", alignItems: "center"}}>
                                            <div style={{width: "36px", height: "36px", borderRadius: "50%", background: "#e0e7ff", color: "#4338ca", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", fontSize: "14px"}}>
                                                {c.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div style={{fontWeight: "600", color: "#1e293b", fontSize: "14px"}}>{c.name}</div>
                                                <div style={{color: "#64748b", fontSize: "12px"}}>{c.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{padding: "16px"}}>
                                        <div style={{display:'flex', flexDirection:'column'}}>
                                            <span style={{color: "#0f172a", fontWeight: "500", fontSize: "13px"}}>{c.department || "Engineering"}</span>
                                            <span style={{fontSize:'12px', color:'#64748b'}}>{c.job_title || "Senior Developer"}</span>
                                        </div>
                                    </td>
                                    <td style={{padding: "16px"}}>
                                        <span style={{color: "#64748b", fontSize: "13px"}}>Jan 5, 2026</span>
                                    </td>
                                    <td style={{padding: "16px"}}>
                                       <StatusBadge status={c.status} />
                                    </td>
                                    <td style={{padding: "16px", textAlign: "right"}}>
                                        <button 
                                            onClick={() => viewDetails(c)}
                                            style={{
                                                background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", 
                                                padding: "6px 12px", cursor: "pointer", color: "#475569", fontWeight: "500", fontSize: "13px",
                                                display: "inline-flex", alignItems: "center", gap: "6px", transition: "all 0.2s"
                                            }}
                                            onMouseOver={(e) => {e.currentTarget.style.borderColor = "#006c8b"; e.currentTarget.style.color = "#006c8b";}}
                                            onMouseOut={(e) => {e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#475569";}}
                                        >
                                            <FaEye /> Review
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            
            {/* Pagination / Footer of card */}
            <div style={{padding: "16px 24px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <span style={{fontSize: "13px", color: "#64748b"}}>Showing {filteredCandidates.length} candidates</span>
                <div style={{display: "flex", gap: "8px"}}>
                    <button style={{border: "1px solid #e2e8f0", background: "white", padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer"}}>Previous</button>
                    <button style={{border: "1px solid #e2e8f0", background: "white", padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer"}}>Next</button>
                </div>
            </div>
        </div>

        {/* Floating Bulk Action Bar - Positioned Below */}
        <div style={{
            position: "sticky", bottom: "20px", marginTop: "20px",
            background: "#1e293b", color: "white", padding: "12px 24px", 
            borderRadius: "12px", boxShadow: "0 10px 25px -5px rgba(30, 41, 59, 0.4)",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            transform: selectedIds.length > 0 ? "translateY(0)" : "translateY(100px)",
            opacity: selectedIds.length > 0 ? 1 : 0,
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            zIndex: 50,
            maxWidth: "600px",
            margin: "20px auto"
        }}>
             <div style={{display: "flex", alignItems: "center", gap: "12px"}}>
                 <div style={{background: "rgba(255,255,255,0.2)", width: "24px", height: "24px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px"}}>
                     {selectedIds.length}
                 </div>
                 <span style={{fontSize: "14px", fontWeight: "500"}}>Candidates selected</span>
             </div>
             <div style={{display: "flex", gap: "12px"}}>
                 <button className="btn-secondary" style={{background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "white", padding: "8px 16px"}} onClick={() => setSelectedIds([])}>Cancel</button>
                 <button 
                     className="btn-primary" 
                     onClick={handleBulkApprove} 
                     style={{
                         background: "#22c55e", border: "none", 
                         padding: "8px 20px", fontSize: "13px", color: "white",
                         display: "flex", alignItems: "center", gap: "8px"
                     }}
                 >
                     <FaCheck /> Approve Selected
                 </button>
             </div>
        </div>

        {/* Modal Logic ... */}
        {selectedCandidate && (
            <div className="modal-overlay" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(5px)', zIndex: 1000
            }}>
                <div className="modal-content" style={{
                    background: 'white', padding: '0', borderRadius: '20px', 
                    width: '90%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                }}>
                    <div style={{
                        padding: "24px", borderBottom: "1px solid #e2e8f0", 
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        position: "sticky", top: 0, background: "white", zIndex: 10
                    }}>
                        <div>
                            <h2 style={{margin: 0, fontSize: "20px", color: "#0f172a", fontWeight: "700"}}>Application Review</h2>
                            <p style={{margin: "4px 0 0", color: "#64748b", fontSize: "14px"}}>
                                Reviewing <span style={{color: "#0f172a", fontWeight: "600"}}>{selectedCandidate.name}</span>
                            </p>
                        </div>
                        <button onClick={closeModal} style={{background: '#f1f5f9', border: 'none', width: "32px", height: "32px", borderRadius: "8px", cursor: 'pointer', color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center"}}>
                            <FaTimes />
                        </button>
                    </div>
                    
                    <div style={{padding: "24px"}}>
                    {modalLoading ? (
                        <div style={{textAlign: "center", padding: "40px"}}>
                            <div className="spinner"></div>
                            <p style={{marginTop: "16px", color: "#64748b"}}>Loading application details...</p>
                        </div>
                    ) : (
                        reviewData && (
                            <>
                                <OnboardingReview 
                                    formData={reviewData} 
                                    readOnly={true} 
                                    hrMode={true}
                                    onSectionAction={(step, action, comments) => {
                                        setSectionStatusMap(prev => ({...prev, [step]: action }));
                                    }}
                                    onEditStep={()=>{}} 
                                />
                                <div style={{
                                    marginTop: "30px", paddingTop: "24px", borderTop: "1px solid #e2e8f0",
                                    display: "flex", gap: "12px", justifyContent: "flex-end", alignItems: "center"
                                }}>
                                    <div style={{marginRight: "auto", fontSize: "13px", color: "#64748b"}}>
                                        {hasRejection ? (
                                            <span style={{color: "#f59e0b", display: "flex", alignItems: "center", gap: "6px"}}><span style={{width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b"}}></span> Changes requested in {Object.values(sectionStatusMap).filter(v=>v==='reject').length} sections</span>
                                        ) : isAllApproved ? (
                                            <span style={{color: "#22c55e", display: "flex", alignItems: "center", gap: "6px"}}><span style={{width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e"}}></span> All sections approved</span>
                                        ) : (
                                            <span>Please review all sections</span>
                                        )}
                                    </div>

                                    {hasRejection ? (
                                        <button className="btn" style={{background: "#f59e0b", color: "white", border: "None", padding: "12px 24px", borderRadius: "10px", cursor: "pointer", fontWeight: "600", fontSize: "14px"}} onClick={() => handleAction(selectedCandidate.id, 'request_changes')}>
                                            Request Changes
                                        </button>
                                    ) : (
                                       <button className="btn" style={{background: "#fee2e2", color: "#ef4444", border: "None", padding: "12px 24px", borderRadius: "10px", cursor: "pointer", fontWeight: "600", fontSize: "14px"}} onClick={() => handleAction(selectedCandidate.id, 'reject')}>
                                            Reject Candidate
                                       </button>
                                    )}

                                     {isAllApproved && (
                                        <div style={{ marginRight: "12px", display: "flex", alignItems: "center", gap: "12px", background: "#f8fafc", padding: "8px 16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                                            <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Negotiated CTC (Annual):</label>
                                            <input 
                                                type="number" 
                                                value={negotiatedCTC} 
                                                onChange={(e) => setNegotiatedCTC(e.target.value)}
                                                style={{ width: "120px", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "6px 10px", fontWeight: "700", color: "#0f172a" }}
                                            />
                                        </div>
                                     )}

                                     {isAllApproved && (
                                        <button className="btn" style={{background: "#0f172a", color: "white", border: "None", padding: "12px 24px", borderRadius: "10px", cursor: "pointer", fontWeight: "600", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px"}} onClick={() => handleAction(selectedCandidate.id, 'approve_all')}>
                                            <FaCheck /> Approve & Onboard
                                        </button>
                                    )}
                                </div>
                            </>
                        )
                    )}
                    </div>
                </div>
            </div>
        )}

      </div>
    </>
  );
}

// Sub-components
const StatCard = ({ title, value, icon, color, sub }) => {
    const colors = {
        blue: { bg: "#eff6ff", text: "#3b82f6", border: "#bfdbfe" },
        orange: { bg: "#fff7ed", text: "#f97316", border: "#fed7aa" },
        purple: { bg: "#faf5ff", text: "#a855f7", border: "#e9d5ff" },
        green: { bg: "#f0fdf4", text: "#22c55e", border: "#bbf7d0" },
    };
    const c = colors[color];

    return (
        <div style={{
            background: "white", padding: "24px", borderRadius: "16px", 
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
            border: "1px solid #f1f5f9",
            display: "flex", flexDirection: "column", gap: "16px",
            transition: "transform 0.2s"
        }}
        onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
        onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "start"}}>
                <div style={{
                    width: "48px", height: "48px", borderRadius: "12px", 
                    background: c.bg, color: c.text, 
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px"
                }}>
                    {icon}
                </div>
                {/* Optional mini chart or indicator */}
            </div>
            <div>
                <div style={{fontSize: "32px", fontWeight: "700", color: "#0f172a", lineHeight: 1}}>{value}</div>
                <div style={{fontSize: "14px", fontWeight: "500", color: "#64748b", marginTop: "4px"}}>{title}</div>
            </div>
            {sub && <div style={{fontSize: "12px", color: "#94a3b8", marginTop: "auto"}}>{sub}</div>}
        </div>
    );
};

const StatusBadge = ({ status }) => {
    const styles = {
        submitted: { bg: "#eff6ff", text: "#3b82f6", label: "Pending Review" },
        pending: { bg: "#eff6ff", text: "#3b82f6", label: "Pending Review" },
        returned: { bg: "#fff7ed", text: "#f97316", label: "Changes Requested" },
        changes_requested: { bg: "#fff7ed", text: "#f97316", label: "Changes Requested" },
        approved: { bg: "#f0fdf4", text: "#16a34a", label: "Approved" },
        rejected: { bg: "#fef2f2", text: "#dc2626", label: "Rejected" },
    };
    const s = styles[status] || styles['pending'];

    return (
        <span style={{
            background: s.bg, color: s.text, 
            padding: "4px 12px", borderRadius: "20px", 
            fontSize: "12px", fontWeight: "600",
            display: "inline-block"
        }}>
            {s.label}
        </span>
    );
};

export default HROnboarding;
