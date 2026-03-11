import React, { useState, useEffect } from "react";
import { FaUsers, FaClock, FaUserCheck, FaPlus, FaBell, FaUserPlus, FaChartLine } from "react-icons/fa";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import "./Dashboard.css";

function HRDashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingOnboarding: 0,
    activeToday: 0
  });

  const [showQuickSetup, setShowQuickSetup] = useState(false);
  const [quickForm, setQuickForm] = useState({
    full_name: "",
    personal_email: "",
    company_email: "",
    department: "",
    job_title: "",
    temp_password: "",
    ctc: ""
  });
  const [departments, setDepartments] = useState([]);
  const [jobTitlesByDept, setJobTitlesByDept] = useState({});
  const [loading, setLoading] = useState(false);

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
      if (data.success) setStats(data.stats);
    } catch (e) { console.error(e); }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch('http://localhost:5000/departments');
      const data = await res.json();
      setDepartments(data.departments || data);
    } catch (error) { console.error(error); }
  };

  const fetchJobTitles = async (deptId, deptName) => {
    try {
      const res = await fetch(`http://localhost:5000/api/job_titles?department_id=${deptId}`);
      const data = await res.json();
      setJobTitlesByDept(prev => ({ ...prev, [deptName]: Array.isArray(data) ? data : [] }));
    } catch (error) { console.error(error); }
  };

  const handleDeptChange = (e) => {
    const deptName = e.target.value;
    const selectedDept = departments.find(d => d.name === deptName);
    setQuickForm({ ...quickForm, department: deptName, job_title: "" });
    if (selectedDept) fetchJobTitles(selectedDept.id, deptName);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setQuickForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!quickForm.full_name || !quickForm.personal_email || !quickForm.department) {
      alert("Please fill in required fields (Name, Email, Department)");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/quick-setup', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quickForm)
      });
      const data = await res.json();
      if (data.success) {
        alert("Employee registered successfully!");
        setShowQuickSetup(false);
        setQuickForm({ full_name: "", personal_email: "", department: "", job_title: "", temp_password: "", ctc: "" });
        fetchStats();
      } else {
        alert("Error: " + data.message);
      }
    } catch (e) { console.error(e); alert("Failed to connect to server"); }
    finally { setLoading(false); }
  };

  const currentJobTitles = jobTitlesByDept[quickForm.department] || [];

  return (
    <>
      <Sidebar onLogout={logout} />

      <div className="dashboard-container">
        <Topbar title="Human Resources" subtitle="Overview of workforce and administrative tasks" />

        <section className="stats-row">
          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Total Workforce</span>
              <FaUsers style={{ color: '#475569' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.totalEmployees}</div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Updated recently</span>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Pending Onboarding</span>
              <FaClock style={{ color: '#475569' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.pendingOnboarding}</div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Requires attention</span>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Attendance Today</span>
              <FaUserCheck style={{ color: '#475569' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.activeToday}</div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Active members</span>
          </div>
        </section>

        <div className="dashboard-grid">
          <div className="main-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Employee Overview</h3>
              <button
                onClick={() => setShowQuickSetup(true)}
                style={{ background: '#0f172a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FaPlus /> Quick Add
              </button>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '40px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
              <FaUsers style={{ fontSize: '2.5rem', color: '#94a3b8', marginBottom: '16px' }} />
              <h4 style={{ margin: 0, color: '#475569' }}>Employee Directory Dashboard</h4>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Detailed metrics and recent hire lists will appear here.</p>
              <button style={{ background: 'none', border: '1px solid #0f172a', padding: '8px 16px', borderRadius: '6px', marginTop: '12px', cursor: 'pointer' }}>View Full Directory</button>
            </div>
          </div>

          <div className="side-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '0.9rem', fontWeight: 700 }}>System Alerts</h3>
              <div style={{ borderLeft: '3px solid #f59e0b', background: '#fffbeb', padding: '12px', borderRadius: '4px', marginBottom: '12px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#92400e' }}>{stats.pendingOnboarding} Pending Onboarding</div>
                <div style={{ fontSize: '0.75rem', color: '#b45309' }}>Please review and approve pending profiles.</div>
              </div>
              <div style={{ borderLeft: '3px solid #3b82f6', background: '#eff6ff', padding: '12px', borderRadius: '4px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e40af' }}>Org Chart Update</div>
                <div style={{ fontSize: '0.75rem', color: '#1d4ed8' }}>2 new positions added to Engineering.</div>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '0.9rem', fontWeight: 700 }}>Quick Access</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {['Onboarding', 'Attendance', 'Org Chart', 'Payroll'].map(item => (
                  <button key={item} style={{ padding: '10px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer' }}>{item}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {showQuickSetup && (
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div className="modal-body" style={{ background: '#fff', width: '500px', borderRadius: '24px', padding: '40px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Add New Employee</h3>
              <p style={{ margin: '0 0 32px', color: '#64748b', fontSize: '0.875rem' }}>Set initial account details and salary for the new joiner.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                   <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>Full Name *</label>
                   <input 
                      name="full_name"
                      value={quickForm.full_name}
                      onChange={handleFormChange}
                      type="text" 
                      placeholder="e.g. Rahul Sharma" 
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} 
                   />
                </div>

                <div>
                   <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>Personal Email *</label>
                   <input 
                      name="personal_email"
                      value={quickForm.personal_email}
                      onChange={handleFormChange}
                      type="email" 
                      placeholder="rahul@example.com" 
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} 
                   />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>Department *</label>
                        <select
                          name="department"
                          value={quickForm.department}
                          onChange={handleDeptChange}
                          style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }}
                        >
                          <option value="">Select Dept</option>
                          {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>Designation</label>
                        <select
                          name="job_title"
                          value={quickForm.job_title}
                          onChange={handleFormChange}
                          style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }}
                        >
                          <option value="">Select Title</option>
                          {currentJobTitles.map(j => <option key={j.id} value={j.name}>{j.name}</option>)}
                        </select>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>Initial Salary (Annual)</label>
                        <input 
                            name="ctc"
                            value={quickForm.ctc}
                            onChange={handleFormChange}
                            type="number" 
                            placeholder="e.g. 1200000" 
                            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 700, color: '#0f172a' }} 
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>Temp Password</label>
                        <input 
                            name="temp_password"
                            value={quickForm.temp_password}
                            onChange={handleFormChange}
                            type="text" 
                            placeholder="Leave blank for auto" 
                            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} 
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                  <button 
                    onClick={() => setShowQuickSetup(false)} 
                    style={{ flex: 1, padding: '14px', background: '#f1f5f9', border: 'none', borderRadius: '12px', fontWeight: 600, color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseOver={e => e.currentTarget.style.background = '#e2e8f0'}
                    onMouseOut={e => e.currentTarget.style.background = '#f1f5f9'}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{ flex: 1, padding: '14px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseOver={e => e.currentTarget.style.background = '#1e293b'}
                    onMouseOut={e => e.currentTarget.style.background = '#0f172a'}
                  >
                    {loading ? 'Processing...' : 'Register Employee'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default HRDashboard;
