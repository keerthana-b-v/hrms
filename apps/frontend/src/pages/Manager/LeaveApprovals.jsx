import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getToken, logout } from '../../utils/auth';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { FaCheck, FaTimes, FaCalendarAlt, FaUser } from 'react-icons/fa';

const LeaveApprovals = () => {
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchPendingLeaves();
    }, []);

    const fetchPendingLeaves = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/leave/pending-approvals', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            if (res.data.success) setPendingLeaves(res.data.leaves);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleAction = async (leaveId, action) => {
        setActionLoading(leaveId);
        try {
            const res = await axios.post('http://localhost:5000/api/leave/action', {
                leave_id: leaveId,
                action: action
            }, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            if (res.data.success) {
                setPendingLeaves(prev => prev.filter(l => l.id !== leaveId));
            }
        } catch (err) { console.error(err); }
        finally { setActionLoading(null); }
    };

    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container">
                <Topbar title="Leave Approvals" subtitle="Review and act on leave requests from your team" />

                <div className="approvals-area" style={{ background: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ margin: '0 0 24px', fontSize: '1.2rem', fontWeight: 700 }}>Pending Requests</h3>

                    {loading ? <p>Loading requests...</p> : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                            {pendingLeaves.length === 0 ? (
                                <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '60px', color: '#94a3b8' }}>
                                    <FaCalendarAlt style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.2 }} />
                                    <p>No pending leave requests to review.</p>
                                </div>
                            ) : pendingLeaves.map(leave => (
                                <div key={leave.id} style={{ border: '1px solid #f1f5f9', borderRadius: '12px', padding: '20px', background: '#f8fafc' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                        <div style={{ width: '40px', height: '40px', background: '#0f172a', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                                            {leave.user_name.charAt(0)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{leave.user_name}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Submitted recently</div>
                                        </div>
                                    </div>

                                    <div style={{ background: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>TYPE</span>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{leave.leave_type}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>DURATION</span>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                                                {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div style={{ marginTop: '12px', fontSize: '0.85rem', color: '#475569', fontStyle: 'italic' }}>
                                            "{leave.reason}"
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <button
                                            onClick={() => handleAction(leave.id, 'approved')}
                                            disabled={actionLoading === leave.id}
                                            style={{
                                                flex: 1,
                                                padding: '10px',
                                                background: '#16a34a',
                                                color: '#fff',
                                                border: 'none',
                                                borderRadius: '8px',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            <FaCheck fontSize="0.8rem" /> Approve
                                        </button>
                                        <button
                                            onClick={() => handleAction(leave.id, 'rejected')}
                                            disabled={actionLoading === leave.id}
                                            style={{
                                                flex: 1,
                                                padding: '10px',
                                                background: '#fff',
                                                color: '#dc2626',
                                                border: '1px solid #dc2626',
                                                borderRadius: '8px',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            <FaTimes fontSize="0.8rem" /> Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default LeaveApprovals;
