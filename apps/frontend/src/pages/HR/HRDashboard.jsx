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
    temp_password: ""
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

  const currentJobTitles = jobTitlesByDept[quickForm.department] || [];

  return (
    <>
      <Sidebar onLogout={logout} />

      <div className="dashboard-container">
        <Topbar title="Human Resources" subtitle="Overview of workforce and administrative tasks" />

        <section className="stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Total Workforce</span>
              <FaUsers style={{ color: '#475569' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.totalEmployees}</div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Updated recently</span>
          </div>

          <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Pending Onboarding</span>
              <FaClock style={{ color: '#475569' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.pendingOnboarding}</div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Requires attention</span>
          </div>

          <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Attendance Today</span>
              <FaUserCheck style={{ color: '#475569' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.activeToday}</div>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Active members</span>
          </div>
        </section>

        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginTop: '24px' }}>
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
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div className="modal-body" style={{ background: '#fff', width: '450px', borderRadius: '16px', padding: '32px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
              <h3 style={{ margin: '0 0 24px' }}>Add New Employee</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <input type="text" placeholder="Full Name" style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <input type="email" placeholder="Personal Email" style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <select
                  value={quickForm.department}
                  onChange={handleDeptChange}
                  style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                >
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button onClick={() => setShowQuickSetup(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                  <button style={{ flex: 1, padding: '12px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Submit</button>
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
