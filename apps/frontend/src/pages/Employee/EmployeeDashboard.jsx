import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import Sidebar from "../../components/Sidebar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import { FaBell } from "react-icons/fa";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ full_name: "John Doe", job_title: "Employee" });
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [todaysHours, setTodaysHours] = useState("0h 0m");
  
  // Month Summary State
  const [monthSummary, setMonthSummary] = useState({ present: 0, late: 0, absent: 0 });
  
  // Notification State
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    const u = getUserInfo();
    if (u) {
      setUser({
        full_name: u.full_name || u.name || "John Doe",
        job_title: u.job_title || "Employee",
      });
    }

    fetchAttendanceStatus();
    fetchMonthSummary();
    fetchNotifications();
  }, []);

  const fetchAttendanceStatus = async () => {
      try {
          const token = getToken();
          const todayStr = new Date().toISOString().split('T')[0];
          const res = await fetch(`http://localhost:5000/api/attendance/me?date=${todayStr}`, {
             headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();
          if (data) {
              setCheckInTime(data.check_in); // "09:30 am"
              setCheckOutTime(data.check_out);
              
              if (data.total_hours) {
                  setTodaysHours(data.total_hours.replace(':', 'h ') + 'm');
              } else if (data.check_in && !data.check_out) {
                  setTodaysHours("Working...");
              }
          }
      } catch (err) {
          console.error("Failed to fetch attendance", err);
      }
  };

  const fetchMonthSummary = async () => {
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/attendance/me/month-summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMonthSummary(data);
      }
    } catch (err) {
      console.error("Failed to fetch month summary", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  const handleNotifClick = async (notif) => {
    try {
      const token = getToken();
      await fetch(`http://localhost:5000/api/notifications/${notif.id}/read`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      // Remove from list
      setNotifications((prev) => prev.filter((n) => n.id !== notif.id));
      setShowNotifDropdown(false);
      
      if (notif.link) {
        navigate(notif.link);
      }
    } catch (error) {
      console.error("Error clicking notif", error);
    }
  };

  const handleCheckIn = async () => {
    try {
        const token = getToken();
        const dateStr = new Date().toISOString().split('T')[0];
        const res = await fetch("http://localhost:5000/api/attendance/me/check-in", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}` 
            },
            body: JSON.stringify({ date: dateStr })
        });
        const data = await res.json();
        if (res.ok) {
            fetchAttendanceStatus(); // Refresh to get formatted time from backend
            fetchMonthSummary(); 
        } else {
            alert(data.message);
        }
    } catch (err) {
        console.error(err);
    }
  };

  const handleCheckOut = async () => {
    try {
        const token = getToken();
        const dateStr = new Date().toISOString().split('T')[0];
        const res = await fetch("http://localhost:5000/api/attendance/me/check-out", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}` 
            },
            body: JSON.stringify({ date: dateStr })
        });
        const data = await res.json();
        if (res.ok) {
            fetchAttendanceStatus();
            fetchMonthSummary();
        } else {
            alert(data.message);
        }
    } catch (err) {
        console.error(err);
    }
  };

  const initials = user.full_name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <Sidebar onLogout={logout} />

      <div className="emp-layout">
        {/* TOP BAR */}
        <header className="emp-topbar">
          <div className="topbar-left">
            <h2 className="page-title">Employee Overview</h2>
            <span className="page-subtitle">Today’s snapshot of your work</span>
          </div>

          <div className="topbar-right">
       
            {/* NOTIFICATION BELL */}
            <div style={{ position: "relative" }}>
              <button 
                className="icon-btn" 
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              >
                <FaBell />
                {notifications.length > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    background: "red",
                    color: "white",
                    borderRadius: "50%",
                    fontSize: "10px",
                    width: "18px",
                    height: "18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    {notifications.length}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div style={{
                  position: "absolute",
                  top: "40px",
                  right: "0",
                  width: "300px",
                  background: "white",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  borderRadius: "8px",
                  zIndex: 1000,
                  overflow: "hidden"
                }}>
                  <div style={{ padding: "12px", borderBottom: "1px solid #eee", fontWeight: "bold" }}>
                    Notifications
                  </div>
                  <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: "12px", color: "#888", textAlign: "center" }}>No new notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => handleNotifClick(n)}
                          style={{
                            padding: "12px",
                            borderBottom: "1px solid #eee",
                            cursor: "pointer",
                            background: n.type === 'onboarding' ? '#f0f9ff' : 'white'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
                          onMouseLeave={(e) => e.currentTarget.style.background = n.type === 'onboarding' ? '#f0f9ff' : 'white'}
                        >
                          <p style={{ margin: 0, fontSize: "14px", color: "#333" }}>{n.message}</p>
                          <span style={{ fontSize: "11px", color: "#999" }}>
                            {new Date(n.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="user-chip">
              <div className="user-text">
                <span className="user-fullname">{user.full_name}</span>
                <span className="user-job_title">{user.job_title}</span>
              </div>
              <div className="user-avatar">{initials}</div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="emp-main">
          {/* ROW 1 – Stats */}
          <section className="emp-row stats-row">
            <div className="stat-card emp-card">
              <div className="stat-label">Today’s hours</div>
              <div className="stat-value">{todaysHours}</div>
              <div className="stat-meta positive">Today</div>
            </div>
            <div className="stat-card emp-card">
                <div className="stat-label">Days Present</div>
                <div className="stat-value">{monthSummary.present}</div>
                <div className="stat-meta positive">This Month</div>
            </div>
            <div className="stat-card emp-card">
                <div className="stat-label">Late Arrivals</div>
                <div className="stat-value">{monthSummary.late}</div>
                <div className={`stat-meta ${monthSummary.late > 0 ? 'warning' : 'neutral'}`}>This Month</div>
            </div>
          </section>

          {/* ROW 2 – ATTENDANCE CARD ONLY */}
          <section className="emp-row">
            <div className="emp-card attendance-card" style={{ maxWidth: '600px' }}>
              <div className="card-header-row">
                <h3>Today’s Attendance</h3>
              </div>

              <div className="attendance-main">
                <div className="attendance-block">
                  <span className="attendance-label">Check In</span>
                  <span className="attendance-time">{checkInTime || "--:--"}</span>
                </div>
                <div className="attendance-block">
                  <span className="attendance-label">Check Out</span>
                  <span className="attendance-time">{checkOutTime || "--:--"}</span>
                </div>
              </div>

              <div className="attendance-actions">
                <button
                  className="primary-btn"
                  onClick={handleCheckIn}
                  disabled={!!checkInTime}
                >
                  {checkInTime ? "Checked In" : "Check In"}
                </button>
                <button
                  className="outline-btn"
                  onClick={handleCheckOut}
                  disabled={!!checkOutTime || !checkInTime}
                >
                  {checkOutTime ? "Checked Out" : "Check Out"}
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

export default EmployeeDashboard;
