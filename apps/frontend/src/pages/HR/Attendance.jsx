import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import "./HRAttendance.css";
import "./Dashboard.css"; // Import the Dashboard CSS for the header
import { FaUsers, FaBell } from "react-icons/fa"; // Added FaBell
import { MdDoneAll, MdCancel, MdEdit } from "react-icons/md";
import { AiOutlineClockCircle } from "react-icons/ai";
import { IoChevronDown } from "react-icons/io5";
import { getToken, getUserInfo, logout } from "../../utils/auth";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

function HRAttendance() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
  });

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [jobTitles, setJobTitles] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [openHeaderFilter, setOpenHeaderFilter] = useState(null);

  const token = getToken();

  // User Info for Header logic
  const user = getUserInfo() || { full_name: "HR Manager", job_title: "Attendance Control" };
  const initials = user.full_name ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase() : "HR";

  // Popup state
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupLoading, setPopupLoading] = useState(false);
  const [popupError, setPopupError] = useState("");
  const [popupEmployee, setPopupEmployee] = useState(null); // {id, name}
  const [popupStats, setPopupStats] = useState(null);
  const [popupTab, setPopupTab] = useState("weekly"); // "weekly" | "monthly"

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editCheckIn, setEditCheckIn] = useState("");
  const [editCheckOut, setEditCheckOut] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  // Default date range to current month
  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    const today = now.toISOString().split("T")[0];
    setFromDate(firstDay);
    setToDate(today);
  }, []);

  // Load departments, job titles, statuses
  useEffect(() => {
    if (!token) {
      console.warn(
        "No token found in localStorage; HR APIs will fail with Token missing"
      );
      return;
    }

    const loadMeta = async () => {
      try {
        const [deptRes, jobRes, statusRes] = await Promise.all([
          fetch("http://localhost:5000/departments"),
          fetch("http://localhost:5000/api/job_titles", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/attendance/hr/statuses", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const deptJson = deptRes.ok ? await deptRes.json() : { departments: [] };
        const deptData = Array.isArray(deptJson.departments)
          ? deptJson.departments
          : [];

        const jobData = jobRes.ok ? await jobRes.json() : [];
        const safeJobData = Array.isArray(jobData) ? jobData : [];

        const statusData = statusRes.ok ? await statusRes.json() : [];
        const safeStatusData = Array.isArray(statusData) ? statusData : [];

        setDepartments(deptData);
        setJobTitles(safeJobData);
        setStatusOptions(safeStatusData);
      } catch (err) {
        console.error("Failed to load meta data", err);
      }
    };

    loadMeta();
  }, [token]);

  // Roles filtered by selected department (job titles)
  const filteredRoles = useMemo(() => {
    if (!deptFilter) return jobTitles;
    const dept = departments.find((d) => d.name === deptFilter);
    if (!dept) return [];
    return jobTitles.filter((job) => job.department_id === dept.id);
  }, [deptFilter, jobTitles, departments]);

  // Load attendance list
  useEffect(() => {
    if (!token) return;

    const loadAttendance = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          search,
          department: deptFilter,
          role: roleFilter,
          status: statusFilter,
          from_date: fromDate,
          to_date: toDate,
          page: String(page),
          per_page: "10",
        });

        const res = await fetch(
          `http://localhost:5000/api/attendance/hr?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!res.ok) {
          console.error("Failed to load attendance", res.status);
          setRecords([]);
          setStats({
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
          });
          setTotalPages(1);
          return;
        }

        const data = await res.json();
        setRecords(Array.isArray(data.records) ? data.records : []);
        setStats(data.stats || {});
        setTotalPages(data.pagination?.total_pages || 1);
      } catch (err) {
        console.error("Error loading attendance", err);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    if (fromDate && toDate) {
      loadAttendance();
      // Keep it dynamic: Refresh every 60 seconds
      const poll = setInterval(loadAttendance, 60000);
      return () => clearInterval(poll);
    }
  }, [
    search,
    deptFilter,
    roleFilter,
    statusFilter,
    fromDate,
    toDate,
    page,
    token,
  ]);

  const statusClass = (s) => {
    switch (s) {
      case "Present":
        return "status-pill status-pill--present";
      case "Absent":
        return "status-pill status-pill--absent";
      case "Late":
        return "status-pill status-pill--late";
      default:
        return "status-pill";
    }
  };

  const toggleHeaderFilter = (name) => {
    setOpenHeaderFilter((prev) => (prev === name ? null : name));
  };

  const handleDeptSelect = (value) => {
    setDeptFilter(value);
    setRoleFilter("");
    setPage(1);
    setOpenHeaderFilter(null);
  };

  const handleRoleSelect = (value) => {
    setRoleFilter(value);
    setPage(1);
    setOpenHeaderFilter(null);
  };

  const handleStatusSelect = (value) => {
    setStatusFilter(value);
    setPage(1);
    setOpenHeaderFilter(null);
  };

  const handleResetFilters = () => {
    const today = new Date().toISOString().split("T")[0];
    setSearch("");
    setDeptFilter("");
    setRoleFilter("");
    setStatusFilter("");
    setFromDate(today);
    setToDate(today);
    setPage(1);
  };

  // ---------- Excel Import ----------
  const fileInputRef = React.useRef(null);

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!token) return;

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/attendance/hr/import", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }, // specific headers like content-type are auto-set by browser for FormData
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        alert(`Import Successful!\nSuccess: ${data.summary.success}\nFailed: ${data.summary.failed}`);
        if (data.summary.errors.length > 0) {
          console.warn("Import Warnings:", data.summary.errors);
          alert("Check console for specific row errors.");
        }
        // Reload
        const today = new Date().toISOString().split("T")[0];
        setFromDate(today);
        setToDate(today);
        window.location.reload();
      } else {
        alert(`Import Failed: ${data.message}`);
      }
    } catch (err) {
      console.error("Import error", err);
      alert("Import error: " + err.message);
    } finally {
      setLoading(false);
      // Clear input
      e.target.value = "";
    }
  };

  const handleExport = async () => {
    if (!token) return;
    try {
      const params = new URLSearchParams({
        search,
        department: deptFilter,
        role: roleFilter,
        status: statusFilter,
        from_date: fromDate,
        to_date: toDate,
      });

      const res = await fetch(
        `http://localhost:5000/api/attendance/hr/export?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        console.error("Export failed", res.status);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance_export_${fromDate || "today"}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export error", err);
    }
  };

  // ---------- Popup stats ----------

  const openStatsPopup = async (row) => {
    if (!token) return;
    setPopupEmployee({ id: row.employee_id, name: row.employee_name });
    setPopupStats(null);
    setPopupError("");
    setPopupLoading(true);
    setPopupOpen(true);

    try {
      const res = await fetch(
        `http://localhost:5000/api/attendance/hr/employee/${row.employee_id}/stats`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        setPopupError("Failed to load stats");
        setPopupLoading(false);
        return;
      }
      const data = await res.json();
      setPopupStats(data);
    } catch (err) {
      console.error("Popup stats error", err);
      setPopupError("Error loading stats");
    } finally {
      setPopupLoading(false);
    }
  };

  const closePopup = () => {
    setPopupOpen(false);
    setPopupStats(null);
    setPopupEmployee(null);
    setPopupError("");
  };

  // Forecast View (Weekly)
  const renderForecastView = (statsData) => {
    const formatDate = (isoStr) => {
      if (!isoStr) return "";
      const d = new Date(isoStr);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const weekRange = statsData.start_date && statsData.end_date
      ? `${formatDate(statsData.start_date)} – ${formatDate(statsData.end_date)}`
      : "Current Week";

    return (
      <section className="popup-section">
        <div className="forecast-summary-card">
          <span className="forecast-week-title">Week of {weekRange}</span>
          <div className="forecast-total-hours">
            Total {statsData.hours || "00:00"} worked
          </div>
        </div>

        <h4 style={{ marginBottom: "12px", fontSize: "15px", color: "#334155" }}>Daily Breakdown</h4>
        <div className="daily-card-list">
          {(statsData.breakdown || []).map((day, idx) => {
            let stClass = "daily-st-upcoming";
            const s = (day.status || "").toLowerCase();
            if (s === "present") stClass = "daily-st-present";
            else if (s === "late") stClass = "daily-st-late";
            else if (s.includes("absent") || s.includes("leave")) stClass = "daily-st-absent";
            else if (s === "weekend") stClass = "daily-st-weekend";

            const dObj = new Date(day.date);
            const dateStr = dObj.toLocaleDateString("en-US", { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
            const hoursText = day.hours ? `${day.hours} worked` : (day.status === "Weekend" ? "Weekend" : "No hours worked");

            return (
              <div key={idx} className="daily-card">
                <div className="daily-card-left">
                  <span className="daily-card-date">{dateStr}</span>
                  <span className="daily-card-hours">{hoursText}</span>
                </div>
                <div className={`daily-card-status ${stClass}`}>
                  {day.status}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  // simple "pie" via percentage bars
  // Render Pie Chart Section
  const renderChartSection = (title, statsData, totalHours, percentage) => {
    const data = [
      { name: "Present", value: statsData.present, color: "#10b981" },
      { name: "Absent", value: statsData.absent, color: "#ef4444" },
    ];

    const hasData = statsData.present > 0 || statsData.absent > 0;

    return (
      <section className="popup-section">
        <h4>{title}</h4>
        <div style={{ width: "100%", height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ color: "#94a3b8", fontSize: "14px" }}>No activity recorded</div>
          )}
        </div>

        <div className="popup-metrics-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "16px" }}>
          <div className="metric-box" style={{ background: "#f8fafc", padding: "12px", borderRadius: "12px", textAlign: "center" }}>
            <span style={{ display: "block", fontSize: "12px", color: "#64748b" }}>Hours Worked</span>
            <span style={{ display: "block", fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>{totalHours || "00:00"}</span>
          </div>
          {percentage !== undefined && (
            <div className="metric-box" style={{ background: "#f8fafc", padding: "12px", borderRadius: "12px", textAlign: "center" }}>
              <span style={{ display: "block", fontSize: "12px", color: "#64748b" }}>Attendance</span>
              <span style={{ display: "block", fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>{percentage}%</span>
            </div>
          )}
        </div>
      </section>
    );
  };

  // ---------- Inline edit ----------

  const startEditRow = (row) => {
    setEditingId(row.id);
    const toInputTime = (val) => {
      if (!val) return "";
      // val is something like "09:27 am" - we want "09:27"
      const parts = val.split(" ");
      const raw = parts[0];
      if (raw.includes(":")) return raw;
      return "";
    };
    setEditCheckIn(row.check_in ? toInputTime(row.check_in) : "");
    setEditCheckOut(row.check_out ? toInputTime(row.check_out) : "");
  };

  const cancelEditRow = () => {
    setEditingId(null);
    setEditCheckIn("");
    setEditCheckOut("");
  };

  const saveEditRow = async (row) => {
    if (!token) return;
    setEditSaving(true);
    try {
      const body = {
        check_in: editCheckIn || null,
        check_out: editCheckOut || null,
      };
      const res = await fetch(
        `http://localhost:5000/api/attendance/hr/${row.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) {
        console.error("Failed to update row", res.status);
        setEditSaving(false);
        return;
      }
      const data = await res.json();

      setRecords((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
              ...r,
              check_in: data.check_in,
              check_out: data.check_out,
              total_hours: data.total_hours,
              status: data.status,
            }
            : r
        )
      );

      setEditingId(null);
      setEditCheckIn("");
      setEditCheckOut("");
    } catch (err) {
      console.error("Edit row error", err);
    } finally {
      setEditSaving(false);
    }
  };
  return (
    <>
      <Sidebar onLogout={logout} />

      <div className="dashboard-container">
        <Topbar title="Attendance Control" subtitle="Live overview of employee check‑ins and history" />

        <div className="content-area" style={{ marginTop: '24px' }}>
          {/* KPI ROW */}
          <section className="att-kpi-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
            {[
              { label: "Total records", value: stats.total, icon: <FaUsers />, color: '#334155' },
              { label: "Present", value: stats.present, icon: <MdDoneAll />, color: '#10b981' },
              { label: "Absent", value: stats.absent, icon: <MdCancel />, color: '#ef4444' },
              { label: "Late arrivals", value: stats.late, icon: <AiOutlineClockCircle />, color: '#f59e0b' },
            ].map((card, idx) => (
              <article key={idx} className="att-kpi-card" style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div className="att-kpi-icon" style={{ fontSize: '1.5rem', color: card.color, background: '#f8fafc', padding: '12px', borderRadius: '12px' }}>{card.icon}</div>
                <div className="att-kpi-text">
                  <span className="att-kpi-label" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{card.label}</span>
                  <span className="att-kpi-value" style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>{card.value ?? 0}</span>
                </div>
              </article>
            ))}
          </section>

          {/* MAIN PANEL */}
          <section className="att-panel">
            <div className="att-panel-header">
              <div className="att-panel-title-block">
                <h2 className="att-panel-title">Attendance records</h2>
                <span className="att-panel-subtitle">
                  {stats.total || 0} record{(stats.total || 0) === 1 ? "" : "s"}
                </span>
              </div>

              <div className="att-panel-controls">
                <div className="att-field att-field--wide">
                  <label></label>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name or ID"
                  />
                </div>

                <div className="att-date-range">
                  <div className="att-field">
                    <label></label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => {
                        setFromDate(e.target.value);
                        setPage(1);
                      }}
                    />
                  </div>
                  <div className="att-field">
                    <label></label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => {
                        setToDate(e.target.value);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="att-btn att-btn--ghost reset-btn"
                  onClick={handleResetFilters}
                >
                  Reset
                </button>

                <button
                  type="button"
                  className="att-btn att-btn--ghost export-btn"
                  onClick={handleImportClick}
                >
                  Import Excel
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                  accept=".csv, .xlsx, .xls"
                />

                <button
                  type="button"
                  className="att-btn att-btn--ghost export-btn"
                  onClick={handleExport}
                >
                  Export Excel
                </button>
              </div>
            </div>

            {/* TABLE */}
            <div
              className="att-table-shell"
              onClick={() => setOpenHeaderFilter(null)}
            >
              <table className="att-table">
                <thead>
                  <tr>
                    <th className="col-id">Employee</th>
                    <th className="col-dept header-filter-cell">
                      {/* Department header */}
                      <div
                        className="header-filter-trigger"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleHeaderFilter("department");
                        }}
                      >
                        <span>
                          Department
                          {deptFilter ? `: ${deptFilter}` : ""}
                        </span>
                        <IoChevronDown className="header-filter-icon" />
                      </div>

                      {openHeaderFilter === "department" && (
                        <div
                          className="header-dropdown"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            className={
                              deptFilter === ""
                                ? "header-dropdown-item header-dropdown-item--active"
                                : "header-dropdown-item"
                            }
                            onClick={() => handleDeptSelect("")}
                          >
                            All
                          </div>

                          {departments.length > 0 &&
                            departments.map((d) => (
                              <div
                                key={d.id}
                                className={
                                  deptFilter === d.name
                                    ? "header-dropdown-item header-dropdown-item--active"
                                    : "header-dropdown-item"
                                }
                                onClick={() => handleDeptSelect(d.name)}
                              >
                                {d.name}
                              </div>
                            ))}
                        </div>
                      )}
                    </th>

                    {/* Job title header */}
                    <th className="col-role header-filter-cell">
                      <div
                        className={
                          deptFilter
                            ? "header-filter-trigger"
                            : "header-filter-trigger header-filter-trigger--disabled"
                        }
                        onClick={(e) => {
                          if (!deptFilter) return;
                          e.stopPropagation();
                          toggleHeaderFilter("role");
                        }}
                      >
                        <span>
                          Job title
                          {roleFilter ? `: ${roleFilter}` : ""}
                          {!deptFilter ? " " : ""}
                        </span>
                        <IoChevronDown className="header-filter-icon" />
                      </div>

                      {openHeaderFilter === "role" && deptFilter && (
                        <div
                          className="header-dropdown"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            className={
                              roleFilter === ""
                                ? "header-dropdown-item header-dropdown-item--active"
                                : "header-dropdown-item"
                            }
                            onClick={() => handleRoleSelect("")}
                          >
                            All
                          </div>

                          {filteredRoles.length > 0 &&
                            filteredRoles.map((job) => (
                              <div
                                key={job.id}
                                className={
                                  roleFilter === job.name
                                    ? "header-dropdown-item header-dropdown-item--active"
                                    : "header-dropdown-item"
                                }
                                onClick={() => handleRoleSelect(job.name)}
                              >
                                {job.name}
                              </div>
                            ))}
                        </div>
                      )}
                    </th>

                    {/* Status header */}
                    <th className="col-status header-filter-cell">
                      <div
                        className="header-filter-trigger"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleHeaderFilter("status");
                        }}
                      >
                        <span>
                          Status
                          {statusFilter ? `: ${statusFilter}` : ""}
                        </span>
                        <IoChevronDown className="header-filter-icon" />
                      </div>

                      {openHeaderFilter === "status" && (
                        <div
                          className="header-dropdown"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            className={
                              statusFilter === ""
                                ? "header-dropdown-item header-dropdown-item--active"
                                : "header-dropdown-item"
                            }
                            onClick={() => handleStatusSelect("")}
                          >
                            All
                          </div>

                          {statusOptions.length > 0 &&
                            statusOptions.map((s) => (
                              <div
                                key={s}
                                className={
                                  statusFilter === s
                                    ? "header-dropdown-item header-dropdown-item--active"
                                    : "header-dropdown-item"
                                }
                                onClick={() => handleStatusSelect(s)}
                              >
                                {s}
                              </div>
                            ))}
                        </div>
                      )}
                    </th>

                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Hours</th>
                    <th>Action</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {!loading && records.length > 0 ? (
                    records.map((row) => {
                      const isEditing = editingId === row.id;
                      const paddedId = String(row.employee_id).padStart(3, "0");
                      return (
                        <tr key={row.id}>
                          <td className="col-name">
                            <div className="emp-cell">
                              <span className="emp-code">EMP-{paddedId}</span>
                              <button
                                type="button"
                                className="emp-name-button"
                                onClick={() => openStatsPopup(row)}
                              >
                                {row.employee_name || "Unknown"}
                              </button>
                            </div>
                          </td>
                          <td className="col-dept-body">
                            {row.department || "-"}
                          </td>
                          <td className="col-role-body">
                            {row.job_title || "-"}
                          </td>
                          <td>
                            <span className={statusClass(row.status)}>
                              {row.status}
                            </span>
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="time"
                                value={editCheckIn}
                                onChange={(e) => setEditCheckIn(e.target.value)}
                              />
                            ) : (
                              row.check_in || "-"
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="time"
                                value={editCheckOut}
                                onChange={(e) => setEditCheckOut(e.target.value)}
                              />
                            ) : (
                              row.check_out || "-"
                            )}
                          </td>
                          <td>{row.total_hours || "-"}</td>
                          <td className="col-actions">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  className="att-btn att-btn--xs att-btn--primary"
                                  disabled={editSaving}
                                  onClick={() => saveEditRow(row)}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="att-btn att-btn--xs att-btn--ghost"
                                  disabled={editSaving}
                                  onClick={cancelEditRow}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="icon-button"
                                onClick={() => startEditRow(row)}
                                title="Edit times"
                              >
                                <MdEdit />
                              </button>
                            )}
                          </td>
                          <td></td>
                        </tr>
                      );
                    })
                  ) : !loading ? (
                    <tr>
                      <td colSpan={10} className="att-table-empty">
                        No records for the selected filters.
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={10} className="att-table-empty">
                        Loading attendance…
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="att-pagination">
              <button
                type="button"
                className="att-btn att-btn--ghost pagination-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="att-page-info">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="att-btn att-btn--ghost pagination-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </section>
        </div>

        {/* POPUP OVERLAY */}
        {popupOpen && (
          <div className="popup-overlay" onClick={closePopup}>
            <div
              className="popup-card"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <div className="popup-header">
                <h3>{popupEmployee?.name} – Insights</h3>
                <button
                  type="button"
                  className="popup-close"
                  onClick={closePopup}
                >
                  ×
                </button>
              </div>

              {popupLoading && (
                <div className="popup-body">Loading statistics…</div>
              )}

              {popupError && !popupLoading && (
                <div className="popup-body popup-error">{popupError}</div>
              )}

              {popupStats && !popupLoading && (
                <div className="popup-body">
                  {/* Tabs */}
                  <div style={{ display: "flex", gap: "10px", marginBottom: "20px", borderBottom: "1px solid #e2e8f0", paddingBottom: "10px" }}>
                    <button
                      type="button"
                      className={`att-btn att-btn--xs ${popupTab === "weekly" ? "att-btn--primary" : "att-btn--ghost"}`}
                      onClick={() => setPopupTab("weekly")}
                      style={{ flex: 1 }}
                    >
                      Weekly Stats
                    </button>
                    <button
                      type="button"
                      className={`att-btn att-btn--xs ${popupTab === "monthly" ? "att-btn--primary" : "att-btn--ghost"}`}
                      onClick={() => setPopupTab("monthly")}
                      style={{ flex: 1 }}
                    >
                      Monthly Overview
                    </button>
                  </div>

                  {/* Content based on Tab */}
                  {popupTab === "weekly" && renderForecastView(popupStats.weekly)}

                  {popupTab === "monthly" && renderChartSection(
                    "Monthly Overview",
                    popupStats.monthly,
                    popupStats.monthly.hours,
                    popupStats.monthly.attendance_percentage
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default HRAttendance;
