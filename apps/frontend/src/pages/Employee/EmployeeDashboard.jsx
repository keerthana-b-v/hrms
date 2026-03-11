import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import { FaClock, FaCheckCircle, FaExclamationCircle, FaBell, FaRegCalendarAlt } from "react-icons/fa";

function EmployeeDashboard() {
  const [user, setUser] = useState({ full_name: "Employee", job_title: "Staff" });
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [todaysHours, setTodaysHours] = useState("0h 0m");
  const [monthSummary, setMonthSummary] = useState({ present: 0, late: 0, absent: 0 });
  const [notifications, setNotifications] = useState([]);

  const [onboardingStatus, setOnboardingStatus] = useState("pending");

  useEffect(() => {
    const u = getUserInfo();
    if (u) {
      setUser({ full_name: u.full_name, job_title: u.job_title });
      setOnboardingStatus(u.onboarding_status || "pending");
      fetchFreshStatus(u.id);
    }
    fetchAttendanceStatus();
    fetchMonthSummary();
  }, []);

  const fetchFreshStatus = async (uid) => {
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/users/${uid}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.user.onboarding_status) {
        const normalized = data.user.onboarding_status.toLowerCase();
        setOnboardingStatus(normalized);
        
        // Sync to localStorage so Sidebar etc. update
        const currentInfo = getUserInfo();
        if (currentInfo && currentInfo.onboarding_status !== data.user.onboarding_status) {
          currentInfo.onboarding_status = data.user.onboarding_status;
          localStorage.setItem("userInfo", JSON.stringify(currentInfo));
        }
      }
    } catch (e) { console.error(e); }
  };

  const fetchAttendanceStatus = async () => {
    try {
      const token = getToken();
      const todayStr = new Date().toISOString().split('T')[0];
      const res = await fetch(`http://localhost:5000/api/attendance/me?date=${todayStr}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data) {
        setCheckInTime(data.check_in);
        setCheckOutTime(data.check_out);
        if (data.total_hours) setTodaysHours(data.total_hours.replace(':', 'h ') + 'm');
      }
    } catch (err) { console.error(err); }
  };

  const fetchMonthSummary = async () => {
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/attendance/me/month-summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setMonthSummary(await res.json());
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container">
        <Topbar title="My Workspace" subtitle="Access your personal workspace and track daily activities" />

        {onboardingStatus !== 'approved' && onboardingStatus !== 'completed' && (
          <div style={{
            background: '#fffbeb',
            border: '1px solid #fcf6d6',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
          }}>
            <div style={{ width: '48px', height: '48px', background: '#f59e0b', color: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
              <FaExclamationCircle />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#92400e' }}>Account Under Review</h3>
              <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: '#b45309' }}>
                {onboardingStatus === 'pending' 
                  ? "Please complete your onboarding details. Your access is restricted until HR approval." 
                  : "Your onboarding was returned/rejected. Please update your details for re-review."}
              </p>
            </div>
            <button 
              onClick={() => window.location.href = '/onboarding'}
              style={{ padding: '10px 20px', background: '#92400e', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
            >
              Go to Onboarding
            </button>
          </div>
        )}

        <div style={{ 
          position: 'relative', 
          opacity: (onboardingStatus === 'approved' || onboardingStatus === 'completed') ? 1 : 0.6, 
          pointerEvents: (onboardingStatus === 'approved' || onboardingStatus === 'completed') ? 'auto' : 'none', 
          filter: (onboardingStatus === 'approved' || onboardingStatus === 'completed') ? 'none' : 'grayscale(0.5)' 
        }}>
          <section className="stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Daily Track</span>
                <div style={{ padding: '8px', background: '#f1f5f9', borderRadius: '8px' }}><FaClock style={{ color: '#334155' }} /></div>
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>{todaysHours}</div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>Active session today</span>
            </div>

            <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Monthly Presence</span>
                <div style={{ padding: '8px', background: '#f0fdf4', borderRadius: '8px' }}><FaCheckCircle style={{ color: '#10b981' }} /></div>
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>{monthSummary.present}</div>
              <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 500 }}>Days recorded</span>
            </div>

            <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Late Marks</span>
                <div style={{ padding: '8px', background: '#fef2f2', borderRadius: '8px' }}><FaExclamationCircle style={{ color: '#ef4444' }} /></div>
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>{monthSummary.late}</div>
              <span style={{ fontSize: '0.75rem', color: monthSummary.late > 0 ? '#ef4444' : '#64748b', fontWeight: 500 }}>This calendar month</span>
            </div>
          </section>

          <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px', marginTop: '24px' }}>
            <div className="main-card" style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Attendance Console</h3>
                <span style={{ fontSize: '0.875rem', color: '#64748b', background: '#f8fafc', padding: '6px 12px', borderRadius: '20px', border: '1px solid #f1f5f9' }}>{new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                <div style={{ padding: '24px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>Shift Start</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#334155' }}>{checkInTime || "--:--"}</div>
                </div>
                <div style={{ padding: '24px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>Shift End</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#334155' }}>{checkOutTime || "--:--"}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                {!checkInTime ? (
                  <button style={{ flex: 1, padding: '16px', background: '#334155', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} onClick={() => handlePunch('in')}>Punch In</button>
                ) : (
                  <button style={{ flex: 1, padding: '16px', background: '#f1f5f9', color: '#94a3b8', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'not-allowed' }}>Punched In</button>
                )}

                {!checkOutTime ? (
                  <button style={{ flex: 1, padding: '16px', background: 'white', border: '2px solid #334155', color: '#334155', borderRadius: '12px', fontWeight: 700, cursor: checkInTime ? 'pointer' : 'not-allowed', opacity: checkInTime ? 1 : 0.5 }} onClick={() => handlePunch('out')}>Punch Out</button>
                ) : (
                  <button style={{ flex: 1, padding: '16px', background: '#f1f5f9', color: '#94a3b8', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'not-allowed' }}>Day Completed</button>
                )}
              </div>
            </div>

            <div className="side-card" style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '32px' }}>
              <h3 style={{ margin: '0 0 24px', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>Company Updates</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
                  <div style={{ width: '40px', height: '40px', background: '#e0f2fe', color: '#0284c7', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FaBell />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>Welcome Onboard</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Your environment is ready for use.</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
                  <div style={{ width: '40px', height: '40px', background: '#fdf2f8', color: '#db2777', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FaRegCalendarAlt />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>New Leave Policy</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Revised casual leave guidelines.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default EmployeeDashboard;
