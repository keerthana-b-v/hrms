import React, { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { logout } from "../../utils/auth";
import { FaCog, FaShieldAlt, FaGlobe, FaBell, FaDatabase, FaMagic } from "react-icons/fa";

const AdminSettings = () => {
    const [activeTab, setActiveTab] = useState("general");

    const tabs = [
        { id: "general", label: "General", icon: <FaCog /> },
        { id: "security", label: "Security", icon: <FaShieldAlt /> },
        { id: "notifications", label: "Notifications", icon: <FaBell /> },
        { id: "appearance", label: "Appearance", icon: <FaMagic /> },
        { id: "infrastructure", label: "Infrastructure", icon: <FaDatabase /> }
    ];

    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container" style={{ fontFamily: "Inter, sans-serif" }}>
                <Topbar title="System Configuration" subtitle="Global environment variables, security protocols and infrastructure tuning" />

                <div style={{ display: "flex", gap: "24px", marginTop: "16px", flexWrap: "wrap", flexDirection: window.innerWidth < 768 ? 'column' : 'row' }}>
                    {/* Sidebar Tabs */}
                    <div style={{
                        width: window.innerWidth < 768 ? '100%' : '240px',
                        flexShrink: 0,
                        display: 'flex',
                        flexDirection: window.innerWidth < 768 ? 'row' : 'column',
                        gap: '8px',
                        overflowX: 'auto',
                        paddingBottom: '8px'
                    }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    padding: "12px 16px",
                                    borderRadius: "12px",
                                    border: "none",
                                    background: activeTab === tab.id ? "#334155" : "transparent",
                                    color: activeTab === tab.id ? "#fff" : "#64748b",
                                    fontWeight: 600,
                                    fontSize: "0.9rem",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                    whiteSpace: 'nowrap',
                                    flex: window.innerWidth < 768 ? 1 : 'none'
                                }}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ background: "#fff", borderRadius: "20px", border: "1px solid #e2e8f0", padding: "clamp(20px, 5vw, 32px)", minHeight: "600px" }}>
                            {activeTab === "general" && (
                                <div>
                                    <h3 style={{ margin: "0 0 24px", fontSize: "1.25rem", fontWeight: 800 }}>General Settings</h3>
                                    <div style={{ display: "grid", gap: "24px", maxWidth: "600px" }}>
                                        <div>
                                            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, color: "#64748b", marginBottom: "8px" }}>Organization Name</label>
                                            <input type="text" defaultValue="ASPL Tech Dev" style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0", outline: "none" }} />
                                        </div>
                                        <div>
                                            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, color: "#64748b", marginBottom: "8px" }}>Primary Timezone</label>
                                            <select style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0", outline: "none", background: "#fff" }}>
                                                <option>(GMT+05:30) India Standard Time</option>
                                                <option>(UTC) Coordinated Universal Time</option>
                                            </select>
                                        </div>
                                        <button style={{ background: "#334155", color: "#fff", padding: "12px 24px", borderRadius: "10px", fontWeight: 700, width: "fit-content", marginTop: "16px" }}>Save Changes</button>
                                    </div>
                                </div>
                            )}

                            {activeTab === "security" && (
                                <div>
                                    <h3 style={{ margin: "0 0 8px", fontSize: "1.25rem", fontWeight: 800 }}>Security Protocols</h3>
                                    <p style={{ margin: "0 0 32px", fontSize: "0.85rem", color: "#64748b" }}>Manage authentication layers and access control rules.</p>

                                    <div style={{ display: "grid", gap: "20px" }}>
                                        {[
                                            { label: "Two-Factor Authentication", desc: "Require OTP for all administrative logins", active: true },
                                            { label: "Session Timeout", desc: "Automatically logout users after 30 minutes of inactivity", active: true },
                                            { label: "IP Whitelisting", desc: "Restrict dashboard access to specific IP ranges", active: false }
                                        ].map((item, i) => (
                                            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px", background: "#f8fafc", borderRadius: "16px", border: "1px solid #f1f5f9" }}>
                                                <div>
                                                    <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{item.label}</div>
                                                    <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{item.desc}</div>
                                                </div>
                                                <div style={{ width: "44px", height: "24px", background: item.active ? "#10b981" : "#cbd5e1", borderRadius: "12px", cursor: "pointer", position: "relative" }}>
                                                    <div style={{ width: "18px", height: "18px", background: "#fff", borderRadius: "50%", position: "absolute", top: "3px", right: item.active ? "3px" : "23px", transition: "all 0.2s" }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === "system" && (
                                <div>
                                    <h3 style={{ margin: "0 0 8px", fontSize: "1.25rem", fontWeight: 800 }}>Core Infrastructure</h3>
                                    <p style={{ margin: "0 0 32px", fontSize: "0.85rem", color: "#64748b" }}>Database connectivity and server-side utilities.</p>

                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}>
                                        <div style={{ padding: "24px", background: "#f8fafc", borderRadius: "16px", border: "1px solid #f1f5f9", textAlign: "center" }}>
                                            <FaDatabase style={{ fontSize: "1.5rem", color: "#334155", marginBottom: "12px" }} />
                                            <div style={{ fontWeight: 800, fontSize: "1.5rem" }}>98%</div>
                                            <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>DB Optimization</div>
                                        </div>
                                        <div style={{ padding: "24px", background: "#f8fafc", borderRadius: "16px", border: "1px solid #f1f5f9", textAlign: "center" }}>
                                            <FaMagic style={{ fontSize: "1.5rem", color: "#334155", marginBottom: "12px" }} />
                                            <div style={{ fontWeight: 800, fontSize: "1.5rem" }}>Active</div>
                                            <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Maintenance Mode</div>
                                        </div>
                                    </div>

                                    <button style={{ width: "100%", marginTop: "32px", padding: "16px", background: "#334155", color: "#fff", border: "none", borderRadius: "12px", fontWeight: 700, cursor: "pointer", fontSize: "0.9rem" }}>
                                        Run Global System Audit
                                    </button>
                                </div>
                            )}

                            {/* Maintenance placeholder for others */}
                            {!["general", "security", "system"].includes(activeTab) && (
                                <div style={{ textAlign: "center", padding: "60px 0" }}>
                                    <FaCog style={{ fontSize: "3rem", color: "#e2e8f0", marginBottom: "16px" }} />
                                    <h3 style={{ fontWeight: 800 }}>Tab Under Maintenance</h3>
                                    <p style={{ color: "#64748b" }}>This configuration module will be available in the next core update.</p>
                                </div>
                            )}

                            <div style={{ marginTop: "40px", paddingTop: "32px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                                <button style={{ padding: "12px 24px", background: "#f1f5f9", color: "#475569", border: "none", borderRadius: "10px", fontWeight: 700, cursor: "pointer" }}>Discard Changes</button>
                                <button style={{ padding: "12px 24px", background: "#334155", color: "#fff", border: "none", borderRadius: "10px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}>Save Settings</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        .dashboard-container {
            margin-left: 76px;
            padding: 32px;
            background: #f9fafb;
            min-height: 100vh;
            transition: all 0.3s;
        }
        @media (max-width: 768px) {
            .dashboard-container {
                margin-left: 0;
                padding: 16px;
                padding-top: 100px;
            }
        }
      `}</style>
        </>
    );
};

export default AdminSettings;
