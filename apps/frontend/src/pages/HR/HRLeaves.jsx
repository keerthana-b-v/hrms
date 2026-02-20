import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getToken, logout } from '../../utils/auth';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { FaCheck, FaTimes, FaInbox } from 'react-icons/fa';

const HRLeaves = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/leave/all-requests', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            if (res.data.success) setLeaves(res.data.leaves);
        } catch (err) {
            console.error(err);
            setError('Failed to load leave requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            const res = await axios.post('http://localhost:5000/api/leave/action', {
                leave_id: id,
                action: action
            }, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            if (res.data.success) {
                fetchLeaves();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Action failed');
        }
    };

    const filteredLeaves = leaves.filter(l => filter === 'all' || l.status === filter);

    const getStatusBadge = (status) => {
        const styles = {
            pending: { bg: '#fffbeb', text: '#d97706', label: 'Pending' },
            approved: { bg: '#f0fdf4', text: '#16a34a', label: 'Approved' },
            rejected: { bg: '#fef2f2', text: '#dc2626', label: 'Rejected' }
        };
        const s = styles[status] || styles.pending;
        return (
            <span style={{
                background: s.bg,
                color: s.text,
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase'
            }}>
                {s.label}
            </span>
        );
    };

    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container">
                <Topbar title="Company Leave Requests" subtitle="Review and manage leave applications across the organization" />

                <div className="content-area" style={{ marginTop: '24px' }}>
                    <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {['all', 'pending', 'approved', 'rejected'].map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            border: filter === f ? 'none' : '1px solid #e2e8f0',
                                            background: filter === f ? '#334155' : 'white',
                                            color: filter === f ? 'white' : '#64748b',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            textTransform: 'capitalize'
                                        }}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
                        ) : error ? (
                            <div style={{ color: 'red', textAlign: 'center', padding: '40px' }}>{error}</div>
                        ) : filteredLeaves.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '80px 40px', color: '#94a3b8' }}>
                                <FaInbox style={{ fontSize: '3rem', marginBottom: '16px' }} />
                                <p>No leave requests found.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <tr>
                                            <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Employee</th>
                                            <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Type</th>
                                            <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Duration</th>
                                            <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Reason</th>
                                            <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Status</th>
                                            <th style={{ padding: '16px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredLeaves.map(l => (
                                            <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '16px', fontWeight: 600, color: '#1e293b' }}>{l.user_name}</td>
                                                <td style={{ padding: '16px', color: '#64748b' }}>{l.leave_type}</td>
                                                <td style={{ padding: '16px', color: '#64748b', fontSize: '0.85rem' }}>
                                                    {new Date(l.start_date).toLocaleDateString()} - {new Date(l.end_date).toLocaleDateString()}
                                                </td>
                                                <td style={{ padding: '16px', color: '#64748b', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {l.reason}
                                                </td>
                                                <td style={{ padding: '16px' }}>{getStatusBadge(l.status)}</td>
                                                <td style={{ padding: '16px' }}>
                                                    {l.status === 'pending' && (
                                                        <div style={{ display: 'flex', gap: '8px' }}>
                                                            <button
                                                                onClick={() => handleAction(l.id, 'approved')}
                                                                style={{ background: '#f0fdf4', color: '#16a34a', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                                                                title="Approve"
                                                            >
                                                                <FaCheck />
                                                            </button>
                                                            <button
                                                                onClick={() => handleAction(l.id, 'rejected')}
                                                                style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                                                                title="Reject"
                                                            >
                                                                <FaTimes />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default HRLeaves;
