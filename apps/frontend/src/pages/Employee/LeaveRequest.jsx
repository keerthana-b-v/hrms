import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getToken, logout } from '../../utils/auth';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';

const LeaveRequest = () => {
    const [leaves, setLeaves] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        leave_type: 'Casual',
        start_date: '',
        end_date: '',
        reason: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchMyLeaves();
    }, []);

    const fetchMyLeaves = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/leave/my-requests', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            if (res.data.success) setLeaves(res.data.leaves);
        } catch (err) { console.error(err); }
    };

    const validateForm = () => {
        if (!formData.start_date || !formData.end_date || !formData.reason) {
            setError("All fields are required.");
            return false;
        }
        const start = new Date(formData.start_date);
        const end = new Date(formData.end_date);
        if (start > end) {
            setError("Start date cannot be after end date.");
            return false;
        }
        if (start < new Date().setHours(0, 0, 0, 0)) {
            setError("Cannot request leave for past dates.");
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        if (!validateForm()) return;

        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/leave/request', formData, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            if (res.data.success) {
                setSuccess("Leave request submitted successfully!");
                setShowForm(false);
                setFormData({ leave_type: 'Casual', start_date: '', end_date: '', reason: '' });
                fetchMyLeaves();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'approved': return { color: '#16a34a', background: '#f0fdf4' };
            case 'rejected': return { color: '#dc2626', background: '#fef2f2' };
            default: return { color: '#d97706', background: '#fffbeb' };
        }
    };

    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container">
                <Topbar title="Leave Management" subtitle="Request leaves and track your application status" />

                <div className="content-area" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '32px', marginTop: '24px' }}>

                    {/* Status Summary & My Leaves */}
                    <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', height: 'fit-content', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                        <h3 style={{ margin: '0 0 24px', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>My History</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {leaves.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No leave requests found.</p> : leaves.map(l => (
                                <div key={l.id} style={{ padding: '16px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>{l.leave_type} Leave</span>
                                        <span style={{
                                            fontSize: '0.65rem',
                                            fontWeight: 800,
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em',
                                            ...getStatusStyle(l.status)
                                        }}>{l.status}</span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
                                        {new Date(l.start_date).toLocaleDateString()} - {new Date(l.end_date).toLocaleDateString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* New Request Form */}
                    <div style={{ background: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>New Leave Request</h3>
                        </div>

                        {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '16px', borderRadius: '12px', marginBottom: '24px', fontSize: '0.875rem', fontWeight: 500, border: '1px solid #fee2e2' }}>{error}</div>}
                        {success && <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '16px', borderRadius: '12px', marginBottom: '24px', fontSize: '0.875rem', fontWeight: 500, border: '1px solid #dcfce7' }}>{success}</div>}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Leave Type</label>
                                    <select
                                        value={formData.leave_type}
                                        onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 600, color: '#334155' }}
                                    >
                                        <option value="Sick">Sick Leave</option>
                                        <option value="Casual">Casual Leave</option>
                                        <option value="Vacation">Vacation</option>
                                        <option value="Emergency">Emergency</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Start Date</label>
                                    <input
                                        type="date"
                                        value={formData.start_date}
                                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 600, color: '#334155' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>End Date</label>
                                    <input
                                        type="date"
                                        value={formData.end_date}
                                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 600, color: '#334155' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reason / Note</label>
                                <textarea
                                    rows="4"
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    placeholder="Explain why you are taking leave..."
                                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', resize: 'none', fontWeight: 500, color: '#334155' }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    padding: '16px',
                                    background: '#334155',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    opacity: loading ? 0.7 : 1,
                                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                }}
                            >
                                {loading ? "Submitting..." : "Submit Leave Request"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default LeaveRequest;
