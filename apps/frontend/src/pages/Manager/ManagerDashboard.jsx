import React, { useState, useEffect } from "react";
import { FaUsers, FaClock, FaUserCheck, FaChartLine, FaTasks } from "react-icons/fa";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout, getUserInfo, getToken } from "../../utils/auth";
import "../HR/Dashboard.css";

function ManagerDashboard() {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        pendingOnboarding: 0,
        activeToday: 0,
    });
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
        fetchTeam();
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

    const fetchTeam = async () => {
        try {
            const token = getToken();
            const res = await fetch('http://localhost:5000/users/hierarchy', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                const u = getUserInfo();
                const subordinates = data.hierarchy.filter(emp => emp.manager_id === u.id);
                setTeam(subordinates);
            }
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    return (
        <>
            <Sidebar onLogout={logout} />

            <div className="dashboard-container">
                <Topbar title="Manager Portal" subtitle="Direct reports management and team operational tracking" />

                <section className="stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                    <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Team Capacity</span>
                            <FaUsers style={{ color: '#334155' }} />
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.totalEmployees}</div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Direct subordinates</span>
                    </div>

                    <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Pending Approvals</span>
                            <FaClock style={{ color: '#334155' }} />
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.pendingOnboarding}</div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Attendance / Leave reviews</span>
                    </div>

                    <div className="stat-card" style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Team Active</span>
                            <FaUserCheck style={{ color: '#334155' }} />
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700, margin: '12px 0 4px' }}>{stats.activeToday}</div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{stats.totalEmployees > 0 ? Math.round((stats.activeToday / stats.totalEmployees) * 100) : 0}% Attendance</span>
                    </div>
                </section>

                <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginTop: '24px' }}>
                    <div className="main-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>Direct Reports</h3>
                            <button style={{ background: 'none', border: '1px solid #e2e8f0', padding: '4px 12px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}>Manage Team</button>
                        </div>
                        <div style={{ padding: '20px' }}>
                            {loading ? <p>Loading team members...</p> : (
                                <div style={{ overflowX: 'auto' }}>
                                    {team.length === 0 ? <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}><p>No subordinates assigned.</p></div> : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ textAlign: 'left', borderBottom: '1px solid #f1f5f9' }}>
                                                    <th style={{ padding: '12px', fontSize: '0.75rem', color: '#64748b' }}>NAME</th>
                                                    <th style={{ padding: '12px', fontSize: '0.75rem', color: '#64748b' }}>DESIGNATION</th>
                                                    <th style={{ padding: '12px', fontSize: '0.75rem', color: '#64748b' }}>STATUS</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {team.map(member => (
                                                    <tr key={member.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                        <td style={{ padding: '12px', fontSize: '0.875rem', fontWeight: 500 }}>{member.name}</td>
                                                        <td style={{ padding: '12px', fontSize: '0.875rem', color: '#64748b' }}>{member.job_title}</td>
                                                        <td style={{ padding: '12px' }}>
                                                            <span style={{
                                                                padding: '2px 8px',
                                                                borderRadius: '4px',
                                                                fontSize: '0.7rem',
                                                                fontWeight: 600,
                                                                background: '#f0fdf4',
                                                                color: '#16a34a'
                                                            }}>
                                                                ONLINE
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="side-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                            <h3 style={{ margin: '0 0 16px', fontSize: '0.9rem', fontWeight: 700 }}>Approvals Queue</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                    <div style={{ background: '#f1f5f9', color: '#334155', padding: '8px', borderRadius: '6px' }}><FaTasks /></div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Leave Requests</div>
                                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>0 pending items</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                    <div style={{ background: '#f1f5f9', color: '#334155', padding: '8px', borderRadius: '6px' }}><FaClock /></div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Late Approvals</div>
                                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{stats.pendingOnboarding} to review</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                            <h3 style={{ margin: '0 0 16px', fontSize: '0.9rem', fontWeight: 700 }}>Direct Actions</h3>
                            <button style={{
                                width: '100%',
                                background: '#334155',
                                color: '#fff',
                                border: 'none',
                                padding: '12px',
                                borderRadius: '8px',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                marginBottom: '8px'
                            }}>Review Attendance</button>
                            <button style={{
                                width: '100%',
                                background: 'white',
                                color: '#334155',
                                border: '1px solid #334155',
                                padding: '12px',
                                borderRadius: '8px',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}>Plan Team Meeting</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ManagerDashboard;
