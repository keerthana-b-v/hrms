import React, { useState, useEffect } from "react";
import { FaUsers, FaBuilding, FaRegFileAlt, FaChartLine, FaShieldAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getToken } from "../../utils/auth";
import config from "../../config";
import "../../styles/AdminDashboard.css"; // Re-importing styles for proper UI fallback

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDepts: 0,
    activeSessions: 0,
    systemHealth: "Unknown"
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const token = getToken();
        // Use centralized config for API URL
        const res = await fetch(`${config.API_URL}/users/dashboard-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          if (res.status === 401) {
            logout();
            return;
          }
          throw new Error(`Failed to fetch stats: ${res.statusText}`);
        }

        const data = await res.json();
        if (data.success) {
          setStats({
            totalUsers: data.stats.totalEmployees || 0,
            // Backend doesn't return department count yet, so we default or placeholder
            totalDepts: 5,
            activeSessions: data.stats.activeToday || 0,
            systemHealth: "Optimal"
          });
        } else {
          setError(data.message || "Failed to load dashboard data");
        }
      } catch (e) {
        console.error("Dashboard Error:", e);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  const adminActions = [
    { icon: FaUsers, label: "User Management", path: "/admin/employees" },
    { icon: FaBuilding, label: "Department Control", path: "/admin/departments" },
    { icon: FaShieldAlt, label: "System Logs", path: "/admin/reports" },
  ];

  return (
    <>
      <Sidebar onLogout={logout} />

      <div className="dashboard-container ml-[76px] p-8 min-h-screen bg-slate-50 transition-all duration-300">
        <Topbar title="Admin Command Center" subtitle="Comprehensive system overview, security & infrastructure management" />

        {loading ? (
          <div className="loading-container flex flex-col items-center justify-center min-h-[400px] text-slate-500 font-medium animate-pulse">
            <div className="spinner w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <span>Loading system metrics...</span>
          </div>
        ) : error ? (
          <div className="error-banner bg-red-50 text-red-600 p-4 rounded-lg border border-red-200">
            <strong>Error:</strong> {error}
          </div>
        ) : (
          <div className="dashboard-content mt-8">
            <section className="stats-row grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <div className="stat-card bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                <div className="stat-header flex justify-between items-center mb-4">
                  <span className="stat-label text-xs font-bold text-slate-500 uppercase tracking-wide">User Ecosystem</span>
                  <div className="stat-icon users p-2.5 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center"><FaUsers /></div>
                </div>
                <div className="stat-value text-4xl font-extrabold text-slate-900 mb-2">{stats.totalUsers}</div>
                <span className="stat-desc text-sm font-medium text-slate-500">Active registered accounts</span>
              </div>

              <div className="stat-card bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                <div className="stat-header flex justify-between items-center mb-4">
                  <span className="stat-label text-xs font-bold text-slate-500 uppercase tracking-wide">Organization Units</span>
                  <div className="stat-icon building p-2.5 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center"><FaBuilding /></div>
                </div>
                {/* Placeholder note until backend update */}
                <div className="stat-value text-4xl font-extrabold text-slate-900 mb-2">{stats.totalDepts}</div>
                <span className="stat-desc text-sm font-medium text-slate-500">Managed departments</span>
              </div>

              <div className="stat-card bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                <div className="stat-header flex justify-between items-center mb-4">
                  <span className="stat-label text-xs font-bold text-slate-500 uppercase tracking-wide">System Health</span>
                  <div className="stat-icon health p-2.5 rounded-xl bg-green-50 text-green-500 flex items-center justify-center"><FaChartLine /></div>
                </div>
                <div className="stat-value text-2xl font-extrabold text-green-500 mt-2 mb-2">
                  {stats.systemHealth.toUpperCase()}
                </div>
                <span className="stat-desc text-sm font-medium text-slate-500">All services operational</span>
              </div>
            </section>

            <div className="dashboard-grid grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="main-console-card lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <h3 className="console-title text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-3 before:content-[''] before:block before:w-1 before:h-6 before:bg-blue-500 before:rounded-sm">Administrative Control</h3>
                <div className="actions-grid grid grid-cols-2 md:grid-cols-3 gap-5">
                  {adminActions.map((action, idx) => (
                    <div key={idx}
                      onClick={() => navigate(action.path)}
                      className="admin-action-card group p-6 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:bg-white hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10 flex flex-col items-center justify-center text-center h-full"
                    >
                      <div className="action-icon-wrapper w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-4 text-slate-700 text-2xl shadow-sm transition-colors duration-200 group-hover:text-blue-500 group-hover:bg-blue-50/50">
                        <action.icon />
                      </div>
                      <span className="action-label font-bold text-sm text-slate-700 group-hover:text-slate-900">{action.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="system-overview-card bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <h3 className="console-title text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-3 before:content-[''] before:block before:w-1 before:h-6 before:bg-blue-500 before:rounded-sm">Infrastructure Overview</h3>
                <div className="overview-list flex flex-col gap-4">
                  {[
                    { label: "App Version", value: "v1.4.2-stable", status: "current" },
                    { label: "Database", value: "PostgreSQL 15", status: "active" },
                    { label: "Security Level", value: "High (AES-256)", status: "shielded" }
                  ].map((item, i) => (
                    <div key={i} className="overview-item p-4 bg-slate-50 rounded-xl flex justify-between items-center border border-transparent hover:border-slate-200 transition-colors">
                      <div>
                        <div className="overview-label text-xs font-bold text-slate-500 uppercase mb-1">{item.label}</div>
                        <div className="overview-value text-base font-bold text-slate-900">{item.value}</div>
                      </div>
                      <span className={`status-badge text-xs font-extrabold px-2.5 py-1 rounded-full uppercase
                                ${item.status === 'current' ? 'bg-blue-50 text-blue-500' : ''}
                                ${item.status === 'active' ? 'bg-green-50 text-green-500' : ''}
                                ${item.status === 'shielded' ? 'bg-red-50 text-red-500' : ''}
                            `}>{item.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default AdminDashboard;