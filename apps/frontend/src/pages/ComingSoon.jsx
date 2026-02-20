import React from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { logout } from '../utils/auth';

const ComingSoon = ({ title }) => {
    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container">
                <Topbar title={title} subtitle="Feature under development" />
                <div style={{
                    background: '#fff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '80px 20px',
                    textAlign: 'center',
                    marginTop: '24px'
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🚧</div>
                    <h2 style={{ color: '#0f172a', marginBottom: '8px' }}>Coming Soon</h2>
                    <p style={{ color: '#64748b' }}>We are working hard to bring the <strong>{title}</strong> module to life.</p>
                </div>
            </div>
        </>
    );
};

export default ComingSoon;
