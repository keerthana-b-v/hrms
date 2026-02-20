import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getToken } from "../../utils/auth";
import {
  FaPlus, FaTrash, FaBuilding, FaEdit, FaChevronDown, FaChevronUp, FaBriefcase, FaCheck, FaTimes
} from "react-icons/fa";

const AdminDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [jobTitles, setJobTitles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newDeptName, setNewDeptName] = useState("");
  const [expandedDept, setExpandedDept] = useState(null);

  // Editing states
  const [editingDept, setEditingDept] = useState(null); // {id, name}
  const [editingTitle, setEditingTitle] = useState(null); // {id, name}
  const [newTitleName, setNewTitleName] = useState("");
  const [showAddTitle, setShowAddTitle] = useState(null); // deptId

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = getToken();
      const [deptRes, titleRes] = await Promise.all([
        fetch("http://localhost:5000/departments"),
        fetch("http://localhost:5000/api/job_titles", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      const deptData = await deptRes.json();
      const titleData = await titleRes.json();

      if (deptData.success) setDepartments(deptData.departments);
      if (Array.isArray(titleData)) setJobTitles(titleData);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  // --- Department Actions ---
  const handleAddDept = async () => {
    if (!newDeptName.trim()) return;
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/admin/departments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newDeptName })
      });
      const data = await res.json();
      if (data.success) {
        setNewDeptName("");
        fetchData();
      } else { alert(data.message); }
    } catch (e) { console.error(e); }
  };

  const handleUpdateDept = async () => {
    if (!editingDept || !editingDept.name.trim()) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/admin/departments/${editingDept.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: editingDept.name })
      });
      const data = await res.json();
      if (data.success) {
        setEditingDept(null);
        fetchData();
      } else { alert(data.message); }
    } catch (e) { console.error(e); }
  };

  const handleDeleteDept = async (id) => {
    if (!window.confirm("Delete this department and ALL its job titles?")) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/admin/departments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) { fetchData(); }
      else { alert(data.message); }
    } catch (e) { console.error(e); }
  };

  // --- Job Title Actions ---
  const handleAddTitle = async (deptId) => {
    if (!newTitleName.trim()) return;
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/admin/job-titles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newTitleName, department_id: deptId })
      });
      const data = await res.json();
      if (data.success) {
        setNewTitleName("");
        setShowAddTitle(null);
        fetchData();
      } else { alert(data.message); }
    } catch (e) { console.error(e); }
  };

  const handleUpdateTitle = async () => {
    if (!editingTitle || !editingTitle.name.trim()) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/admin/job-titles/${editingTitle.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: editingTitle.name })
      });
      const data = await res.json();
      if (data.success) {
        setEditingTitle(null);
        fetchData();
      } else { alert(data.message); }
    } catch (e) { console.error(e); }
  };

  const handleDeleteTitle = async (id) => {
    if (!window.confirm("Delete this job title?")) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/admin/job-titles/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) { fetchData(); }
      else { alert(data.message); }
    } catch (e) { console.error(e); }
  };

  // New helper functions for the new UI structure
  const startEditDept = (dept) => {
    setEditingDept(dept);
    setNewDeptName(dept.name); // Pre-fill for modal
    setShowDeptModal(true);
  };

  const startEditJob = (job) => {
    setEditingTitle(job);
    setNewTitleName(job.name); // Pre-fill for modal
    setShowJobModal(true);
  };

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container">
        <Topbar title="Department Control" subtitle="Architect organization structure and manage job designations" />

        <div style={{ padding: '0px' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {/* Add Department Section */}
            <div style={{ background: '#fff', padding: 'clamp(20px, 5vw, 32px)', borderRadius: '24px', border: '1px solid #e2e8f0', marginBottom: '32px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Create Organizational Unit</h3>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
                  <FaBuilding style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    placeholder="e.g. Engineering, Creative..."
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                    style={{ width: '100%', padding: '14px 16px 14px 48px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem' }}
                  />
                </div>
                <button onClick={handleAddDept} style={{ padding: '14px 28px', background: '#334155', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', width: 'auto' }}>
                  ADD UNIT
                </button>
              </div>
            </div>

            {/* Departments List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {departments.map(dept => (
                <div key={dept.id} style={{ background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  {/* Header Row */}
                  <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: expandedDept === dept.id ? '#f8fafc' : '#fff', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '48px', height: '48px', background: '#f1f5f9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155', fontSize: '1.2rem' }}>
                        <FaBuilding />
                      </div>
                      <div>
                        {editingDept?.id === dept.id ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input
                              autoFocus
                              value={editingDept.name}
                              onChange={(e) => setEditingDept({ ...editingDept, name: e.target.value })}
                              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                            />
                            <button onClick={handleUpdateDept} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}><FaCheck /></button>
                            <button onClick={() => setEditingDept(null)} style={{ background: '#f1f5f9', color: '#64748b', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}><FaTimes /></button>
                          </div>
                        ) : (
                          <>
                            <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.1rem' }}>{dept.name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
                              {jobTitles.filter(t => t.department_id === dept.id).length} Active Designations
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => setEditingDept({ id: dept.id, name: dept.name })} style={{ padding: '10px', borderRadius: '10px', background: '#f1f5f9', color: '#334155', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Edit"><FaEdit /></button>
                      <button onClick={() => handleDeleteDept(dept.id)} style={{ padding: '10px', borderRadius: '10px', background: '#fef2f2', color: '#ef4444', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Delete"><FaTrash /></button>
                      <button
                        onClick={() => setExpandedDept(expandedDept === dept.id ? null : dept.id)}
                        style={{ padding: '10px 16px', borderRadius: '10px', background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.8rem' }}
                      >
                        {expandedDept === dept.id ? <><FaChevronUp /> <span className="hide-mobile">HIDE</span></> : <><FaChevronDown /> <span className="hide-mobile">MANAGE</span></>}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Job Titles Section */}
                  {expandedDept === dept.id && (
                    <div style={{ padding: '8px 24px 24px', borderTop: '1px solid #f1f5f9', background: '#fff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0' }}>
                        <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Designations</h4>
                        {!showAddTitle && (
                          <button
                            onClick={() => setShowAddTitle(dept.id)}
                            style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            <FaPlus /> ADD NEW
                          </button>
                        )}
                      </div>

                      {showAddTitle === dept.id && (
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', background: '#f8fafc', padding: '12px', borderRadius: '12px', flexWrap: 'wrap' }}>
                          <input
                            autoFocus
                            placeholder="Enter job title name..."
                            value={newTitleName}
                            onChange={(e) => setNewTitleName(e.target.value)}
                            style={{ flex: 1, minWidth: '150px', padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none' }}
                          />
                          <button onClick={() => handleAddTitle(dept.id)} style={{ padding: '0 16px', background: '#334155', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', height: '40px' }}>SAVE</button>
                          <button onClick={() => setShowAddTitle(null)} style={{ padding: '0 16px', background: '#fff', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', height: '40px' }}>CANCEL</button>
                        </div>
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '12px' }}>
                        {jobTitles.filter(t => t.department_id === dept.id).map(title => (
                          <div key={title.id} style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid #f1f5f9', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                              <FaBriefcase style={{ color: '#94a3b8', fontSize: '0.8rem', flexShrink: 0 }} />
                              {editingTitle?.id === title.id ? (
                                <input
                                  autoFocus
                                  value={editingTitle.name}
                                  onChange={(e) => setEditingTitle({ ...editingTitle, name: e.target.value })}
                                  onBlur={handleUpdateTitle}
                                  onKeyDown={(e) => e.key === 'Enter' && handleUpdateTitle()}
                                  style={{ border: 'none', borderBottom: '2px solid #334155', outline: 'none', fontWeight: 600, padding: 0, width: '100%' }}
                                />
                              ) : (
                                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#334155', wordBreak: 'break-all' }}>{title.name}</span>
                              )}
                            </div>
                            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                              <button onClick={() => setEditingTitle({ id: title.id, name: title.name })} style={{ padding: '6px', borderRadius: '6px', background: 'transparent', color: '#94a3b8', border: 'none', cursor: 'pointer' }}><FaEdit /></button>
                              <button onClick={() => handleDeleteTitle(title.id)} style={{ padding: '6px', borderRadius: '6px', background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', opacity: 0.6 }}><FaTrash /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1024px) {
            .hide-mobile { display: none; }
        }
      `}</style>
    </>
  );
}

export default AdminDepartments;
