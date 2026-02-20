import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getToken } from "../../utils/auth";
import { FaTerminal, FaFileExport } from "react-icons/fa";
import "../../styles/AdminReports.css";

const AdminReports = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = getToken();
      // TODO: Move API URL to environment variable
      const res = await fetch("http://localhost:5000/api/admin/system-logs", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
      } else {
        throw new Error(data.message || "Failed to fetch logs");
      }
    } catch (e) {
      console.error(e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (isoString) => {
    try {
      return new Date(isoString).toLocaleTimeString();
    } catch (e) {
      return isoString;
    }
  };

  const handleExport = () => {
    // Placeholder for export functionality
    alert("Export feature coming soon in production release.");
  };

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container admin-reports-container">
        <Topbar title="Admin Command Center" subtitle="Comprehensive system overview, security & infrastructure management" />

        <div className="reports-content">
          <section className="reports-stats-grid">
            <div className="reports-stat-card">
              <div className="stat-icon-wrapper terminal">
                <FaTerminal />
              </div>
              <div className="stat-content">
                <div className="stat-label">SYSTEM EVENTS</div>
                <div className="stat-value">{logs.length} Total Logs</div>
              </div>
            </div>

            <div className="reports-stat-card" onClick={handleExport} style={{ cursor: 'pointer' }}>
              <div className="stat-icon-wrapper export">
                <FaFileExport />
              </div>
              <div className="stat-content">
                <div className="stat-label">EXPORT READY</div>
                <div className="stat-value">Audit CSV</div>
              </div>
            </div>
          </section>

          <div className="logs-grid">
            <div className="log-console-card">
              <div className="console-header">
                <span className="console-title">System Activity Stream</span>
                <div className="window-controls">
                  <div className="control-dot red"></div>
                  <div className="control-dot yellow"></div>
                  <div className="control-dot green"></div>
                </div>
              </div>

              <div className="console-body">
                {loading ? (
                  <div className="loading-state">Initializing log stream connection...</div>
                ) : error ? (
                  <div className="error-state">Connection Lost: {error}</div>
                ) : logs.length > 0 ? (
                  logs.map(log => (
                    <div key={log.id} className="log-entry">
                      <span className="log-time">[{formatTime(log.timestamp)}]</span>
                      <span className="log-method">{log.method}</span>
                      <span className="log-endpoint">{log.endpoint}</span>
                      <span className={`log-status ${log.status_code < 400 ? 'success' : 'error'}`}>{log.status_code}</span>
                      <span className="log-ip">- {log.ip_address}</span>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">No logs available.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminReports;
