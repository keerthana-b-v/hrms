import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import {
  FaSearch, FaEdit, FaTrash, FaShieldAlt, FaFilter, FaChevronLeft, FaChevronRight
} from "react-icons/fa";
import { MdOutlineAdminPanelSettings } from "react-icons/md";
import { useNavigate } from "react-router-dom";

const AdminEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [editingUser, setEditingUser] = useState(null);
  const [editData, setEditData] = useState({ access_level: 1, full_name: "" });

  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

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

  const handleUpdate = async () => {
    if (!editingUser) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/users/${editingUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });
      const data = await res.json();
      if (data.success) {
        alert("User updated successfully");
        setEditingUser(null);
        fetchEmployees();
      } else {
        alert(data.message);
      }
    } catch (e) {
      console.error(e);
      alert("Error updating user");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("CRITICAL: Are you sure you want to PERMANENTLY delete this user? This action will remove all their records including attendance and profile.")) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        alert("User removed from system");
        fetchEmployees();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startEdit = (emp) => {
    setEditingUser(emp);
    setEditData({ access_level: emp.access_level, full_name: emp.name });
  };

  // Filter Logic
  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container">
        <Topbar title="User Ecosystem Management" subtitle="System-wide access control, role assignment and account moderation" />

        <div style={{ padding: '0px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '20px'
          }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
              <FaSearch style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search accounts..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} // Reset to page 1 on search
                style={{
                  width: '100%', padding: '14px 16px 14px 48px', borderRadius: '12px',
                  border: '1px solid #e2e8f0', background: '#fff', fontSize: '0.9rem', outline: 'none'
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: '12px', width: 'auto', flexWrap: 'wrap' }}>
              <button
                onClick={() => alert("Filters feature coming soon!")}
                style={{ padding: '10px 16px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, cursor: 'pointer' }}>
                <FaFilter /> <span className="hide-mobile">Filters</span>
              </button>
              <button
                onClick={() => navigate('/admin/reports')}
                style={{ padding: '10px 16px', background: '#334155', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, cursor: 'pointer' }}>
                <MdOutlineAdminPanelSettings /> <span className="hide-mobile">Audit</span>
              </button>
            </div>
          </div>

          <div style={{
            background: '#fff',
            borderRadius: '20px',
            border: '1px solid #e2e8f0',
            overflowX: 'auto',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
            width: '100%',
            maxWidth: '100%'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <tr>
                  <th style={{ padding: '20px 24px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Identity / Account</th>
                  <th style={{ padding: '20px 24px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Access Priority</th>
                  <th style={{ padding: '20px 24px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>System Role</th>
                  <th style={{ padding: '20px 24px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Account Status</th>
                  <th style={{ padding: '20px 24px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', textAlign: 'center' }}>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map(emp => (
                  <tr key={emp.id} style={{ borderBottom: '1px solid #f8fafc', transition: 'background 0.2s' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#f1f5f9', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#334155' }}>
                          {emp.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem' }}>{emp.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '6px',
                        background: emp.access_level >= 3 ? '#fff7ed' : '#f0f9ff',
                        color: emp.access_level >= 3 ? '#9a3412' : '#0369a1',
                        border: `1px solid ${emp.access_level >= 3 ? '#ffedd5' : '#e0f2fe'}`
                      }}>
                        LEVEL {emp.access_level}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#334155', fontWeight: 500 }}>
                        {emp.access_level >= 3 ? <FaShieldAlt style={{ color: '#f59e0b', fontSize: '14px' }} /> : null}
                        {emp.role}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: emp.status === 'Active' ? '#10b981' : '#cbd5e1' }}></span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: emp.status === 'Active' ? '#065f46' : '#64748b' }}>{emp.status}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                        <button onClick={() => startEdit(emp)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Change Role">
                          <FaEdit style={{ fontSize: '14px', fill: '#64748b' }} />
                        </button>
                        <button onClick={() => handleDelete(emp.id)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #fee2e2', background: '#fff', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Terminate Account">
                          <FaTrash style={{ fontSize: '14px', fill: '#ef4444' }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* PAGINATION CONTROLS */}
            <div style={{ padding: '20px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filtered.length)} of {filtered.length}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', background: currentPage === 1 ? '#f8fafc' : '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', color: '#64748b' }}
                >
                  <FaChevronLeft size={12} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => paginate(i + 1)}
                    style={{
                      padding: '8px 12px',
                      border: currentPage === i + 1 ? 'none' : '1px solid #e2e8f0',
                      borderRadius: '8px',
                      background: currentPage === i + 1 ? '#0f172a' : '#fff',
                      color: currentPage === i + 1 ? '#fff' : '#64748b',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.85rem'
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', background: currentPage === totalPages ? '#f8fafc' : '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', color: '#64748b' }}
                >
                  <FaChevronRight size={12} />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* EDIT MODAL */}
        {editingUser && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: '#fff', padding: '32px', borderRadius: '24px', width: '400px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 800 }}>Account Moderation</h3>
              <p style={{ margin: '0 0 24px', fontSize: '0.85rem', color: '#64748b' }}>Update credentials for {editingUser.name}</p>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>Access Level</label>
                <select
                  value={editData.access_level}
                  onChange={(e) => setEditData({ ...editData, access_level: e.target.value })}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none' }}
                >
                  <option value={1}>Level 1 (Employee)</option>
                  <option value={2}>Level 2 (Manager)</option>
                  <option value={3}>Level 3 (HR Head / Admin)</option>
                </select>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>Display Name</label>
                <input
                  type="text"
                  value={editData.full_name}
                  onChange={(e) => setEditData({ ...editData, full_name: e.target.value })}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setEditingUser(null)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                <button onClick={handleUpdate} style={{ flex: 1, padding: '12px', background: '#334155', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}>Apply Changes</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`
        @media (max-width: 1024px) {
            .hide-mobile { display: none; }
        }
      `}</style>
    </>
  );
}

export default AdminEmployees;
