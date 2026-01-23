

// export default HRDashboard;
import React, { useState, useEffect } from "react";
import { FaUsers, FaClock, FaUserCheck, FaUserTimes, FaPlus, FaFileAlt, FaBell, FaUserPlus } from "react-icons/fa";
import Sidebar from "../../components/Sidebar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import "./Dashboard.css";

function HRDashboard() {
  const user = getUserInfo() || { full_name: "John Doe", job_title: "HR Manager" };
  const initials = user.full_name.split(" ").map(n => n[0]).join("").toUpperCase();

  // States
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingOnboarding: 0,
    activeToday: 0,
    onLeave: 0
  });
  
  const [showQuickSetup, setShowQuickSetup] = useState(false);
  const [quickForm, setQuickForm] = useState({
    full_name: "",
    personal_email: "",
    company_email: "",      // ← NEW: Manual company email
    department: "",
    job_title: "",
    temp_password: ""
  });
  const [departments, setDepartments] = useState([]);
  const [jobTitlesByDept, setJobTitlesByDept] = useState({}); // ← Dept → Job Titles
  const [loading, setLoading] = useState(false);
  const [deptLoading, setDeptLoading] = useState({}); // Loading per dept

  // Fetch data on mount
  useEffect(() => {
    fetchDepartments();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
        const token = getToken();
        const res = await fetch('http://localhost:5000/users/dashboard-stats', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
            setStats(data.stats);
        }
    } catch (e) { console.error(e); }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch('http://localhost:5000/departments');
      const data = await res.json();
      setDepartments(data.departments || data);
    } catch (error) {
      console.error('Departments fetch failed:', error);
    }
  };

  // Fetch job titles when department changes
  const fetchJobTitles = async (departmentName) => {
    if (!departmentName || deptLoading[departmentName]) return;
    
    setDeptLoading(prev => ({ ...prev, [departmentName]: true }));
    
    try {
      const res = await fetch(`http://localhost:5000/api/job_titles?department=${departmentName}`);
      const data = await res.json();
      setJobTitlesByDept(prev => ({ ...prev, [departmentName]: Array.isArray(data) ? data : [] }));
    } catch (error) {
      console.error(`Job titles for ${departmentName} failed:`, error);
    } finally {
      setDeptLoading(prev => ({ ...prev, [departmentName]: false }));
    }
  };

  const handleDeptChange = (e) => {
    const dept = e.target.value;
    setQuickForm({ 
      ...quickForm, 
      department: dept, 
      job_title: "" // Reset job title when dept changes
    });
    if (dept) {
      fetchJobTitles(dept);
    } else {
      setJobTitlesByDept(prev => ({ ...prev, [dept]: [] }));
    }
  };

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/quick-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quickForm)
      });
      
      const result = await res.json();
      
      if (result.success) {
        alert(`✅ Success! Invite sent to ${quickForm.personal_email}`);
        setQuickForm({
          full_name: "",
          personal_email: "",
          company_email: "",
          department: "",
          job_title: "",
          temp_password: ""
        });
        setShowQuickSetup(false);
      } else {
        alert(`❌ Error: ${result.message || 'Something went wrong'}`);
      }
    } catch (error) {
      alert(`❌ Network error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const alerts = [
    { title: "Pending Onboarding", count: stats.pendingOnboarding, type: "pending" },
  ];

  const quickActions = [
    { icon: FaUsers, label: "All Employees", color: "#10B981" },
  ];

  const currentJobTitles = jobTitlesByDept[quickForm.department] || [];

  return (
    <>
      <Sidebar onLogout={logout} />
      
      <div className="dashboard-container">
        {/* TOPBAR */}
        <header className="emp-topbar">
          <div className="topbar-left">
            <h2 className="page-title">HR Overview</h2>
            <span className="page-subtitle">Today's snapshot of your work</span>
          </div>

          <div className="topbar-right">
            <div className="search-wrapper">
              <input type="text" className="search-input" placeholder="Search employees, tasks..." />
            </div>
            <button className="icon-btn" title="Notifications"><FaBell /></button>
            <div className="user-chip">
              <div className="user-text">
                <span className="user-fullname">{user.full_name}</span>
                <span className="user-job_title">{user.job_title}</span>
              </div>
              <div className="user-avatar">{initials}</div>
            </div>
          </div>
        </header>

        {/* STATS ROW */}
        <section className="stats-row">
          <div className="stat-card">
            <div className="stat-icon"><FaUsers /></div>
            <div className="stat-info">
              <div className="stat-number">{stats.totalEmployees}</div>
              <div className="stat-label">Total Employees</div>
            </div>
          </div>
          <div className="stat-card pending">
            <div className="stat-icon"><FaClock /></div>
            <div className="stat-info">
              <div className="stat-number">{stats.pendingOnboarding}</div>
              <div className="stat-label">Pending Onboarding</div>
            </div>
          </div>
          <div className="stat-card active">
            <div className="stat-icon"><FaUserCheck /></div>
            <div className="stat-info">
              <div className="stat-number">{stats.activeToday}</div>
              <div className="stat-label">Active Today</div>
            </div>
          </div>
        </section>

        <div className="dashboard-grid">
          {/* QUICK SETUP MODAL */}
          {showQuickSetup && (
            <div className="quick-setup-overlay" onClick={() => setShowQuickSetup(false)}>
              <div className="quick-setup-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <FaUserPlus className="modal-icon" />
                  <h3>Quick Employee Setup</h3>
                  <p className="modal-subtitle">Add new hire in 30 seconds</p>
                </div>

                <form onSubmit={handleQuickSubmit} className="quick-form">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={quickForm.full_name}
                      onChange={(e) => setQuickForm({...quickForm, full_name: e.target.value})}
                      placeholder="Sanju"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Personal Email *</label>
                      <input
                        type="email"
                        value={quickForm.personal_email}
                        onChange={(e) => setQuickForm({...quickForm, personal_email: e.target.value})}
                        placeholder="sanju@gmail.com"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Company Email *</label>
                      <input
                        type="email"
                        value={quickForm.company_email}
                        onChange={(e) => setQuickForm({...quickForm, company_email: e.target.value})}
                        placeholder="sanju@yourcompany.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Department *</label>
                      <select
                        value={quickForm.department}
                        onChange={handleDeptChange}
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept.id} value={dept.name}>{dept.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Job Title *</label>
                      <select
                        value={quickForm.job_title}
                        onChange={(e) => setQuickForm({...quickForm, job_title: e.target.value})}
                        disabled={!quickForm.department || deptLoading[quickForm.department]}
                        required
                      >
                        <option value="">
                          {quickForm.department 
                            ? (deptLoading[quickForm.department] ? 'Loading...' : 'Select Job Title') 
                            : 'Select Department First'
                          }
                        </option>
                        {currentJobTitles.map(job => (
                          <option key={job.id} value={job.name}>{job.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Temporary Password</label>
                    <input
                      type="text"
                      value={quickForm.temp_password}
                      onChange={(e) => setQuickForm({...quickForm, temp_password: e.target.value})}
                      placeholder="Leave blank for auto-generate"
                    />
                  </div>

                  <div className="modal-actions">
                    <button 
                      type="button" 
                      className="btn-cancel" 
                      onClick={() => setShowQuickSetup(false)}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn-send" 
                      disabled={loading || !quickForm.department || currentJobTitles.length === 0}
                    >
                      {loading ? "Sending..." : "Send Invite →"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* COMBINED ACTIONS CARD */}
          <div className="combined-actions-card">
            <div className="card-header">
              <h3>Overview & Actions</h3>
              <button className="quick-setup-btn" onClick={() => setShowQuickSetup(true)}>
                <FaPlus /> Quick Setup
              </button>
            </div>
            
            <div className="combined-content">
              {/* ALERTS SECTION */}
              <div className="combined-section">
                <h4 className="section-subtitle">Attention Needed</h4>
                {alerts.length === 0 ? (
                  <div className="empty-state">No pending items</div>
                ) : (
                  <div className="alerts-list">
                    {alerts.map((alert, idx) => (
                      <div key={idx} className={`alert-item ${alert.type}`}>
                        <span className="alert-count">{alert.count}</span>
                        <span>{alert.title}</span>
                        <button className="alert-action" title="View Details" onClick={() => {
                          if (alert.type === 'pending') window.location.href = '/hr/onboarding';
                        }}>→</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DIVIDER */}
              <div className="combined-divider"></div>

              {/* QUICK ACTIONS SECTION */}
              <div className="combined-section">
                <h4 className="section-subtitle">Quick Access</h4>
                <div className="actions-list">
                  {quickActions.map((action, idx) => {
                    const Icon = action.icon;
                    return (
                      <div key={idx} className="action-item" style={{'--accent': action.color}}>
                        <div className="action-icon"><Icon /></div>
                        <span>{action.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default HRDashboard;
