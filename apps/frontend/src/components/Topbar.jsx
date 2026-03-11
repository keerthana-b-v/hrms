import { FaBell, FaSearch, FaUserCircle, FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaUserPlus } from 'react-icons/fa';
import { getUserInfo, getToken } from '../utils/auth';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const Topbar = ({ title, subtitle }) => {
    const user = getUserInfo() || { full_name: "User", role: "Employee", access_level: 1 };
    const initials = user.full_name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U";
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [showNotifs, setShowNotifs] = useState(false);
    const notifRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        // Auto-refresh notifications every 30 seconds
        const timer = setInterval(fetchNotifications, 30000);
        
        const handleClickOutside = (event) => {
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setShowNotifs(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        
        return () => {
            clearInterval(timer);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const fetchNotifications = async () => {
        try {
            const token = getToken();
            if (!token) return;
            const res = await fetch('http://localhost:5000/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setNotifications(data.notifications || []);
            }
        } catch (e) {
            console.error("Failed to fetch notifications", e);
        }
    };

    const markAsRead = async (id) => {
        try {
            const token = getToken();
            await fetch(`http://localhost:5000/api/notifications/${id}/read`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (e) { console.error(e); }
    };

    const handleNotifClick = (notif) => {
        if (notif.link) navigate(notif.link);
        markAsRead(notif.id);
        setShowNotifs(false);
    };

    const getNotifIcon = (type) => {
        switch (type) {
            case 'onboarding': return <FaUserPlus style={{ color: '#006c8b' }} />;
            case 'alert': return <FaExclamationCircle style={{ color: '#ef4444' }} />;
            case 'info': return <FaInfoCircle style={{ color: '#3b82f6' }} />;
            default: return <FaBell style={{ color: '#64748b' }} />;
        }
    };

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

                <div className="notif-container" style={{ position: 'relative' }} ref={notifRef}>
                    <button 
                        className="icon-btn" 
                        onClick={() => setShowNotifs(!showNotifs)}
                        style={{
                            background: '#f8fafc',
                            color: '#0f172a',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative'
                        }}
                    >
                        <FaBell size={18} />
                        {notifications.length > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: '-4px',
                                right: '-4px',
                                background: '#ef4444',
                                color: '#fff',
                                fontSize: '10px',
                                borderRadius: '50%',
                                padding: '2px 6px',
                                border: '2px solid #fff',
                                fontWeight: 700
                            }}>
                                {notifications.length}
                            </span>
                        )}
                    </button>

                    {showNotifs && (
                        <div className="notif-dropdown" style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            marginTop: '12px',
                            width: '320px',
                            background: '#fff',
                            borderRadius: '16px',
                            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                            border: '1px solid #e2e8f0',
                            zIndex: 2000,
                            overflow: 'hidden'
                        }}>
                            <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700 }}>Notifications</h4>
                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{notifications.length} New</span>
                            </div>
                            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                {notifications.length === 0 ? (
                                    <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                                        No new notifications
                                    </div>
                                ) : (
                                    notifications.map(n => (
                                        <div 
                                            key={n.id} 
                                            onClick={() => handleNotifClick(n)}
                                            style={{
                                                padding: '16px',
                                                borderBottom: '1px solid #f8fafc',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                gap: '12px',
                                                transition: 'background 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
                                        >
                                            <div style={{
                                                width: '36px',
                                                height: '36px',
                                                borderRadius: '10px',
                                                background: '#f1f5f9',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0
                                            }}>
                                                {getNotifIcon(n.type)}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ margin: 0, fontSize: '0.85rem', color: '#1e293b', fontWeight: 500, lineHeight: 1.4 }}>{n.message}</p>
                                                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            {notifications.length > 0 && (
                                <div style={{ padding: '12px', background: '#f8fafc', textAlign: 'center' }}>
                                    <button style={{ background: 'none', border: 'none', color: '#006c8b', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>View All Activity</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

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
