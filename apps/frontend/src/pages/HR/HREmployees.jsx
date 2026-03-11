import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import {
  FaPlus, FaSearch, FaEye, FaEdit, FaTrash,
  FaUserPlus, FaBell, FaCalendarAlt, FaTimes
} from "react-icons/fa";
import OnboardingReview from "../OnboardingReview"; // Import Review Component
import "./Employees.css";

const HREmployees = () => {
  const user = getUserInfo() || { full_name: "HR Manager", job_title: "Administrator" };
  const initials = user.full_name ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase() : "HR";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [employees, setEmployees] = useState([]);
  const [depts, setDepts] = useState([]);
  const [jobTitles, setJobTitles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ dept: "All", role: "All", status: "All", date: "" });

  // View Modal State
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [viewData, setViewData] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchMetadata();
  }, []);

  // ... fetchMetadata & fetchEmployees ... (keep same)

  const fetchMetadata = async () => {
    try {
      const token = getToken();
      const [deptRes, titleRes] = await Promise.all([
        fetch("http://localhost:5000/api/employee/departments"),
        fetch("http://localhost:5000/api/employee/job-titles")
      ]);
      const deptData = await deptRes.json();
      const titleData = await titleRes.json();

      if (Array.isArray(deptData.data)) setDepts(deptData.data);
      else if (Array.isArray(deptData)) setDepts(deptData);

      if (Array.isArray(titleData.data)) setJobTitles(titleData.data);
      else if (Array.isArray(titleData)) setJobTitles(titleData);

    } catch (e) { console.error(e); }
  }

  const fetchEmployees = async () => {
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setEmployees(data.users);
      }
    } catch (err) {
      console.error("Failed to fetch employees", err);
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (emp) => {
    setSelectedEmp(emp);
    setViewLoading(true);
    try {
      const token = getToken();
      // Try to get full onboarding review data which has all details
      const res = await fetch(`http://localhost:5000/api/onboarding/hr/review/${emp.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setViewData(data.data);
      } else {
        // Fallback or alert
        alert("Detailed profile data not found.");
        setSelectedEmp(null);
      }
    } catch (e) {
      console.error(e);
      alert("Error fetching details");
    } finally {
      setViewLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee? This action cannot be undone.")) return;
    alert(`Delete implementation for ID ${id} pending backend API.`);
  };

  const handleEdit = (emp) => {
    alert(`Edit function for ${emp.name} coming soon.`);
  };

  const closeViewModal = () => {
    setSelectedEmp(null);
    setViewData(null);
  };

  const filteredEmployees = employees.filter(emp => {
    const matchSearch = searchTerm === "" || (emp.name && emp.name.toLowerCase().includes(searchTerm.toLowerCase())) || (emp.email && emp.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchDept = filters.dept === "All" || emp.dept === filters.dept;
    const matchRole = filters.role === "All" || emp.role === filters.role;
    const matchStatus = filters.status === "All" || emp.status === filters.status;
    const matchDate = filters.date ? (emp.joined && emp.joined.startsWith(filters.date)) : true;

    return matchSearch && matchDept && matchRole && matchStatus && matchDate;
  });

  return (
    <div className="hr-layout-root">
      <Sidebar onLogout={logout} />

      <main className="hr-content-wrapper">
        <Topbar title="Employee Directory" subtitle="Manage your organization's talent and review profiles" />

        <div className="hr-toolbar-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div className="search-wrapper" style={{ position: 'relative', width: '300px' }}>
            <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' }}
            />
          </div>
          <div className="stats-badges">
            <div className="mini-stat">Total <b>{employees.length}</b></div>
            <div className="mini-stat active">Active <b>{employees.filter(e => e.status === "Active" || e.status === "Completed").length}</b></div>
          </div>
        </div>

        <div className="table-container-card">
          <table className="hr-styled-table">
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>
                  <select className="heading-dropdown" onChange={(e) => setFilters({ ...filters, dept: e.target.value })}>
                    <option value="All">Department</option>
                    {depts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </th>
                <th>
                  <select className="heading-dropdown" onChange={(e) => setFilters({ ...filters, role: e.target.value })} disabled={filters.dept === "All"} style={{ opacity: filters.dept === "All" ? 0.5 : 1 }}>
                    <option value="All">Job Title</option>
                    {jobTitles.filter(t => {
                      if (filters.dept === "All") return false;
                      const deptId = depts.find(d => d.name === filters.dept)?.id;
                      return t.department_id === deptId;
                    }).map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                  </select>
                </th>
                <th>Reporting Manager</th>
                <th>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    Joined Date
                    <input
                      type="date"
                      style={{ border: 'none', background: 'transparent', width: '20px', cursor: 'pointer', opacity: 0.5 }}
                      onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                    />
                    {filters.date && <span style={{ fontSize: "10px", color: "blue" }}>{filters.date}</span>}
                  </div>
                </th>
                <th>
                  <select className="heading-dropdown" onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                    <option value="All">Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div className="emp-profile-cell">
                      <div className="emp-img-initials">{(emp.name || "U").charAt(0)}</div>
                      <div className="emp-meta">
                        <span className="e-name">{emp.name || "Unknown"}</span>
                        <span className="e-mail">{emp.email}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className="cell-text">{emp.dept}</span></td>
                  <td><span className="cell-text">{emp.role}</span></td>
                  <td><span className="cell-text">{emp.manager_name || 'N/A'}</span></td>
                  <td><span className="cell-text">{emp.joined ? emp.joined.split('T')[0] : 'N/A'}</span></td>
                  <td>
                    <span className={`status-pill ${emp.status.toLowerCase().replace(" ", "-")}`}>
                      {emp.status}
                    </span>
                  </td>
                    <td style={{ textAlign: 'center' }}>
                      <div className="actions-flex" style={{ justifyContent: 'center', gap: '8px' }}>
                        <button className="act-icon-btn view" title="View Detail" onClick={() => handleView(emp)} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                          <FaEye size={16} />
                        </button>
                        <button className="act-icon-btn edit" title="Edit User" onClick={() => handleEdit(emp)} style={{ background: '#e0f2fe', color: '#0284c7', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                          <FaEdit size={16} />
                        </button>
                        {user.role !== 'hr_intern' && (
                          <button className="act-icon-btn delete" title="Remove" onClick={() => handleDelete(emp.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                            <FaTrash size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredEmployees.length === 0 && <div style={{ padding: "20px", textAlign: "center", color: "#888" }}>No employees found matching filters</div>}
        </div>
      </main>

      {/* --- VIEW DETAILS MODAL --- */}
      {selectedEmp && (
        <div className="modal-backdrop-blur">
          <div className="registration-modal-card" style={{ maxWidth: "900px", width: "90%", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="modal-top">
              <div className="modal-title-box">
                <h3 style={{ fontSize: "20px" }}>Employee Profile</h3>
                <p>{selectedEmp.name} (ID: {selectedEmp.id})</p>
              </div>
              <button className="btn-close-modal" onClick={closeViewModal}><FaTimes /></button>
            </div>
            <div style={{ padding: "20px" }}>
              {viewLoading ? <p>Loading profile...</p> : (
                viewData ? (
                  <OnboardingReview formData={viewData} readOnly={true} onEditStep={() => { }} />
                ) : <p>No data available.</p>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}; // End Component

export default HREmployees;