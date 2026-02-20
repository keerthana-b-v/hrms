import React from 'react';
import { FaBell, FaSearch, FaUserCircle } from 'react-icons/fa';
import { getUserInfo } from '../utils/auth';

const Topbar = ({ title, subtitle }) => {
    const user = getUserInfo() || { full_name: "User", role: "Employee", access_level: 1 };
    const initials = user.full_name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U";

    return (
        <header className="emp-topbar" style={{
            background: '#ffffff',
            color: '#0f172a',
            borderBottom: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 32px',
            borderRadius: '12px',
            marginBottom: '24px',
            transition: 'all 0.3s ease'
        }}>
            <div className="topbar-left">
                <h2 className="page-title" style={{
                    margin: 0,
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: '#0f172a'
                }}>{title}</h2>
                <span className="page-subtitle" style={{
                    fontSize: '0.875rem',
                    color: '#64748b'
                }}>{subtitle}</span>
            </div>

            <div className="topbar-right" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div className="search-wrapper" style={{ position: 'relative' }}>
                    <FaSearch style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94a3b8'
                    }} />
                    <input
                        type="text"
                        placeholder="Search..."
                        style={{
                            padding: '8px 12px 8px 36px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            background: '#f8fafc',
                            color: '#0f172a',
                            width: '200px',
                            fontSize: '0.875rem'
                        }}
                    />
                </div>

                <button className="icon-btn" style={{
                    background: '#f8fafc',
                    color: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <FaBell />
                </button>

                <div className="user-profile" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '4px 4px 4px 12px',
                    borderRadius: '10px',
                    background: '#f1f5f9'
                }}>
                    <div className="user-info" style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.full_name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{user.job_title || user.role}</div>
                    </div>
                    <div className="user-avatar" style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: '#0f172a',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.875rem'
                    }}>
                        {initials}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
