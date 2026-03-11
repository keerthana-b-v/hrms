import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { logout, getToken, getUserRole } from "../utils/auth";
import { 
  FaCalendarAlt, FaUpload, FaDownload, 
  FaInfoCircle, FaPencilAlt, FaTrash, 
  FaPlus, FaCheck, FaTimes, FaGlobeAmericas,
  FaChevronLeft, FaChevronRight 
} from "react-icons/fa";

function HolidayCalendar() {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Year Selector State (Professional standard)
  const [currentYear, setCurrentYear] = useState(2026);

  const userRole = getUserRole();
  const isAdminOrHR = userRole === 'admin' || userRole === 'hr';

  useEffect(() => {
    fetchHolidays();
  }, []);

  const fetchHolidays = async () => {
    try {
      const token = getToken();
      const res = await fetch("http://localhost:5000/api/holidays", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setHolidays(data.holidays || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanent delete? This cannot be undone.")) return;
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/admin/holidays/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchHolidays();
    } catch (err) { console.error(err); }
  };

  const handleEdit = (holiday) => {
    setEditingId(holiday.id);
    setEditForm({ ...holiday });
  };

  const saveEdit = async () => {
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/admin/holidays/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        setEditingId(null);
        fetchHolidays();
      }
    } catch (err) { console.error(err); }
  };

  const isHolidayOnDate = (d, m, y) => {
    return holidays.find(h => {
      const hDate = new Date(h.date);
      return hDate.getDate() === d && hDate.getMonth() === m && hDate.getFullYear() === y;
    });
  };

  // 12-Month Professional Grid View Components
  const MiniMonth = ({ monthIndex, year }) => {
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const firstDay = new Date(year, monthIndex, 1).getDay(); // 0=Sun
    // Group holidays by month
  const groupedHolidays = holidays.reduce((acc, current) => {
    const d = new Date(current.date);
    if (d.getFullYear() === currentYear) {
      const month = d.toLocaleString('default', { month: 'long' });
      if (!acc[month]) acc[month] = [];
      acc[month].push(current);
    }
    return acc;
  }, {});
    const monthName = new Date(year, monthIndex).toLocaleString('default', { month: 'long' });
    
    // Padding for Monday-start calendar
    const startPadding = firstDay === 0 ? 6 : firstDay - 1;
    const cells = [];
    
    for (let i = 0; i < startPadding; i++) cells.push(null);
    for (let i = 1; i <= daysInMonth; i++) cells.push(i);

    return (
      <div style={{ background: '#fff', padding: '16px', borderRadius: '16px', border: '1px solid #f1f5f9', position: 'relative' }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '0.875rem', fontWeight: 800, color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
          {monthName}
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', fontSize: '10px', color: '#94a3b8', fontWeight: 800, marginBottom: '8px' }}>
          <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span style={{color:'#cbd5e1'}}>S</span><span style={{color:'#cbd5e1'}}>S</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} style={{ height: '22px' }} />;
            const hol = isHolidayOnDate(day, monthIndex, year);
            return (
              <div 
                key={day} 
                title={hol ? hol.name : ''}
                style={{ 
                  height: '24px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '11px', 
                  fontWeight: hol ? 900 : 500,
                  borderRadius: '6px',
                  background: hol ? '#3b82f6' : 'transparent',
                  color: hol ? '#fff' : '#475569',
                  cursor: hol ? 'help' : 'default',
                  transition: 'all 0.2s'
                }}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      <Sidebar onLogout={logout} />
      <div className="dashboard-container" style={{ background: '#f8fafc', padding: '40px', minHeight: '100vh', fontFamily: "'Outfit', 'Inter', sans-serif" }}>
        
        {/* Professional Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#3b82f6', fontWeight: 800, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '2px', marginBottom: '4px' }}>
                    <FaGlobeAmericas /> Corporate Schedule
                </div>
                <h1 style={{ margin: 0, fontSize: '2.25rem', fontWeight: 900, color: '#0f172a' }}>Global Calendar</h1>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: '#fff', padding: '8px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <button 
                  onClick={() => setCurrentYear(y => y-1)}
                  style={{ background: '#f8fafc', border: 'none', width: '36px', height: '36px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}
                >
                    <FaChevronLeft size={12}/>
                </button>
                <div style={{ padding: '0 20px', fontWeight: 900, fontSize: '1.25rem', color: '#0f172a' }}>{currentYear}</div>
                <button 
                  onClick={() => setCurrentYear(y => y+1)}
                  style={{ background: '#f8fafc', border: 'none', width: '36px', height: '36px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}
                >
                    <FaChevronRight size={12}/>
                </button>
            </div>
        </div>

        {/* 12-MONTH GRID VIEW */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px', marginBottom: '60px' }}>
            {[...Array(12)].map((_, i) => (
                <MiniMonth key={i} monthIndex={i} year={currentYear} />
            ))}
        </div>

        {/* LIST VIEW (Professional Details Section) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingTop: '40px', borderTop: '1px solid #e2e8f0' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', margin:0 }}>Schedule Breakdowns</h2>
            {isAdminOrHR && (
                <button 
                  onClick={() => setShowAddModal(true)}
                  style={{ background: '#0f172a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}
                >
                  <FaPlus size={10} /> Add Event
                </button>
            )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '40px' }}>
            
            {/* Detailed List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {holidays.filter(h => new Date(h.date).getFullYear() === currentYear).length === 0 ? (
                    <div style={{ padding: '60px', borderRadius: '24px', border: '2px dashed #e2e8f0', textAlign: 'center', background: '#fff' }}>
                        <FaCalendarAlt size={40} style={{ color: '#cbd5e1', marginBottom: '16px'}} />
                        <p style={{ fontWeight: 700, color: '#64748b' }}>No holidays mapped for {currentYear}</p>
                    </div>
                ) : (
                    holidays
                    .filter(h => new Date(h.date).getFullYear() === currentYear)
                    .sort((a,b) => new Date(a.date) - new Date(b.date))
                    .map(h => (
                        <div key={h.id} style={{ background: '#fff', padding: '20px', borderRadius: '20px', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.2s' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div style={{ height: '54px', width: '54px', background: '#eff6ff', borderRadius: '14px', display: 'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                                    <span style={{ fontSize:'1rem', fontWeight:900, color: '#1d4ed8' }}>{new Date(h.date).getDate()}</span>
                                    <span style={{ fontSize:'0.6rem', fontWeight:800, color: '#60a5fa', textTransform:'uppercase' }}>{new Date(h.date).toLocaleString('default', { month: 'short' })}</span>
                                </div>
                                
                                {editingId === h.id ? (
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ padding: '8px', border: '1px solid #3b82f6', borderRadius: '8px' }} />
                                        <button onClick={saveEdit} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer' }}><FaCheck /></button>
                                        <button onClick={() => setEditingId(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer' }}><FaTimes /></button>
                                    </div>
                                ) : (
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <h4 style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>{h.name}</h4>
                                            <span style={{ padding: '2px 8px', background: '#f1f5f9', borderRadius:'20px', fontSize: '10px', fontWeight: 800, color: '#64748b' }}>{h.holiday_type}</span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(h.date).toLocaleDateString('default', { weekday: 'long' })} • {h.description}</p>
                                    </div>
                                )}
                            </div>

                            {isAdminOrHR && !editingId && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => handleEdit(h)} style={{ background: '#f8fafc', border:'1px solid #e2e8f0', width:'34px', height:'34px', borderRadius:'10px', color: '#64748b', cursor:'pointer' }}><FaPencilAlt size={12} /></button>
                                    <button onClick={() => handleDelete(h.id)} style={{ background: '#f8fafc', border:'1px solid #e2e8f0', width:'34px', height:'34px', borderRadius:'10px', color: '#ef4444', cursor:'pointer' }}><FaTrash size={12} /></button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Admin Utility Sidebox */}
            {isAdminOrHR && (
                <div style={{ position: 'sticky', top: '40px' }}>
                    <div style={{ background: '#fff', padding: '32px', borderRadius: '32px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        <h4 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 900 }}>Data Services</h4>
                        <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5, marginBottom:'24px' }}>Import your external calendar via standard CSV format to sync all role-based dashboards.</p>
                        
                        <label style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center', 
                            padding: '24px', 
                            border: '1.5px dashed #e2e8f0', 
                            borderRadius: '16px', 
                            cursor: 'pointer',
                            background: '#f8fafc',
                            transition: 'all 0.2s'
                        }}>
                            <FaUpload size={24} style={{ color: '#3b82f6', marginBottom:'12px' }} />
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0f172a' }}>{uploading ? 'Processing...' : 'Upload Data File'}</span>
                            <input type="file" accept=".csv" onChange={async (e) => {
                                const file = e.target.files[0];
                                if (!file) return;
                                const formData = new FormData();
                                formData.append("file", file);
                                setUploading(true);
                                try {
                                    const token = getToken();
                                    const res = await fetch("http://localhost:5000/api/admin/holidays/upload", {
                                        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: formData
                                    });
                                    if (res.ok) fetchHolidays();
                                } catch(e) {} finally { setUploading(false); }
                            }} hidden />
                        </label>
                        
                        <button 
                            onClick={() => {
                                window.location.href = "http://localhost:5000/static/hrms_template.csv";
                            }}
                            style={{ width:'100%', marginTop:'16px', background:'transparent', border:'1px solid #e2e8f0', padding:'12px', borderRadius:'14px', fontSize:'0.75rem', fontWeight:800, color:'#64748b', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer' }}
                        >
                            <FaDownload size={14} /> System Template
                        </button>

                        <div style={{ marginTop:'32px', padding:'20px', background:'#eff6ff', borderRadius:'20px', border:'1px solid #dbeafe' }}>
                            <div style={{ display:'flex', gap:'12px' }}>
                                <div style={{ minWidth:'24px', height:'24px', background:'#3b82f6', color:'#fff', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center' }}>
                                    <FaInfoCircle size={12} />
                                </div>
                                <p style={{ margin:0, fontSize:'0.7rem', color:'#1d4ed8', fontWeight:600, lineHeight:1.4 }}>Calendar updates are pushed to all regional stakeholders in real-time.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Modal for Manual Add */}
        {showAddModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#fff', width: '400px', borderRadius: '32px', padding: '40px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                <h3 style={{ margin: '0 0 24px', fontSize: '1.5rem', fontWeight: 900 }}>Create Event</h3>
                <div style={{ display: 'grid', gap: '16px' }}>
                    <input id="n-name" placeholder="Event Name" style={{ width:'100%', padding:'14px', borderRadius:'12px', border:'1px solid #e2e8f0', background:'#f8fafc', fontWeight: 700 }} />
                    <input id="n-date" type="date" style={{ width:'100%', padding:'14px', borderRadius:'12px', border:'1px solid #e2e8f0', background:'#f8fafc', fontWeight: 700 }} />
                    <div style={{ display:'flex', gap:'12px', marginTop:'12px' }}>
                        <button onClick={() => setShowAddModal(false)} style={{ flex:1, padding:'14px', border:'none', borderRadius:'14px', fontWeight:800, background:'#f1f5f9', color:'#64748b' }}>Cancel</button>
                        <button 
                          style={{ flex:1, padding:'14px', border:'none', borderRadius:'14px', fontWeight:800, background:'#0f172a', color:'#fff' }}
                          onClick={async () => {
                              const name = document.getElementById('n-name').value;
                              const date = document.getElementById('n-date').value;
                              if (!name || !date) return;
                              const token = getToken();
                              const res = await fetch("http://localhost:5000/api/admin/holidays", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                                  body: JSON.stringify({ name, date, holiday_type: 'Fixed' })
                              });
                              if (res.ok) { setShowAddModal(false); fetchHolidays(); }
                          }}
                        >Confirm</button>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
      `}</style>
    </>
  );
}

export default HolidayCalendar;
