import "../styles/Sidebar.css";
import {
    FaHome,
    FaUsers,
    FaClipboardList,
    FaBuilding,
    FaChartBar,
    FaCog,
    FaSignOutAlt,
    FaCalendarAlt,
    FaFileAlt,
    FaDollarSign,
    FaChartLine,
    FaUserPlus,
    FaCheckCircle,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import Logo from "../assets/react.svg";

import { getToken, getUserInfo } from "../utils/auth";

const roleBasedMenus = {
    admin: [
        { label: "Admin Console", icon: <FaHome />, path: "/admin/dashboard" },
        { label: "User Management", icon: <FaUsers />, path: "/admin/employees" },
        { label: "Departments", icon: <FaBuilding />, path: "/admin/departments" },
        { label: "System Logs", icon: <FaFileAlt />, path: "/admin/reports" },
        { label: "Org Chart", icon: <FaChartLine />, path: "/hr/hierarchy" },
        { label: "Holiday Calendar", icon: <FaCalendarAlt />, path: "/holidays" },
        { label: "Settings", icon: <FaCog />, path: "/admin/settings" },
    ],

    hr: [
        { label: "HR Dashboard", icon: <FaHome />, path: "/hr/dashboard" },
        { label: "Employee Directory", icon: <FaUsers />, path: "/hr/employees" },
        { label: "Onboarding", icon: <FaUserPlus />, path: "/hr/onboarding" },
        { label: "Org Chart", icon: <FaChartLine />, path: "/hr/hierarchy" },
        { label: "Attendance Records", icon: <FaClipboardList />, path: "/hr/attendance" },
        { label: "Leave Management", icon: <FaCalendarAlt />, path: "/hr/leaves" },
        { label: "Payroll", icon: <FaDollarSign />, path: "/hr/payroll" },
        { label: "Holiday Calendar", icon: <FaCalendarAlt />, path: "/holidays" },
    ],

    hr_intern: [
        { label: "Dashboard", icon: <FaHome />, path: "/hr/dashboard" },
        { label: "Employees", icon: <FaUsers />, path: "/hr/employees" },
        { label: "Onboarding", icon: <FaUserPlus />, path: "/hr/onboarding" },
        { label: "Org Chart", icon: <FaChartLine />, path: "/hr/hierarchy" },
        { label: "Attendance", icon: <FaClipboardList />, path: "/hr/attendance" },
        { label: "Holiday Calendar", icon: <FaCalendarAlt />, path: "/holidays" },
    ],

    manager: [
        { label: "Manager Portal", icon: <FaHome />, path: "/manager/dashboard" },
        { label: "My Team", icon: <FaUsers />, path: "/manager/dashboard" },
        { label: "Leave Approvals", icon: <FaCheckCircle />, path: "/manager/leaves" },
        { label: "My Leave", icon: <FaCalendarAlt />, path: "/emp/leaves" },
        { label: "Attendance Requests", icon: <FaClipboardList />, path: "/emp/attendance" },
        { label: "Holiday Calendar", icon: <FaCalendarAlt />, path: "/holidays" },
        { label: "Team Org", icon: <FaChartLine />, path: "/hr/hierarchy" },
    ],

    employee: [
        { label: "My Dashboard", icon: <FaHome />, path: "/emp/dashboard" },
        { label: "My Attendance", icon: <FaClipboardList />, path: "/emp/attendance" },
        { label: "Request Leave", icon: <FaCalendarAlt />, path: "/emp/leaves" },
        { label: "My Documents", icon: <FaFileAlt />, path: "/emp/documents" },
        { label: "My Payslips", icon: <FaDollarSign />, path: "/emp/payroll" },
        { label: "Holiday Calendar", icon: <FaCalendarAlt />, path: "/holidays" },
    ],
};

function Sidebar({ onLogout }) {
    const [role, setRole] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    const logoutCallback = useCallback(onLogout, [onLogout]);

    useEffect(() => {
        const token = getToken();
        const user = getUserInfo();

        if (!token || !user) {
            logoutCallback();
            return;
        }

        if (user.role) {
            setRole(user.role.toLowerCase());
        } else {
            logoutCallback();
        }
    }, [logoutCallback]);

    const user = getUserInfo();
    const onboardingStatus = user?.onboarding_status?.toLowerCase();
    
    let menuItems = roleBasedMenus[role] || roleBasedMenus.employee;

    // Restriction Logic for Employees
    if (role === 'employee' && onboardingStatus !== 'approved' && onboardingStatus !== 'completed') {
        menuItems = [
            { label: "My Dashboard", icon: <FaHome />, path: "/emp/dashboard" },
            { label: "Complete Onboarding", icon: <FaUserPlus />, path: "/onboarding" },
        ];
    }

    const confirmLogout = () => {
        setShowModal(false);
        logoutCallback();
    };

    return (
        <>
            <aside
                className={`sidebar ${isCollapsed ? "sidebar--collapsed" : ""}`}
                id="sidebar"
            >
                <div className="logo-area">
                    <div className="logo-row">
                        <img src={Logo} alt="Logo" className="logo" />
                        {!isCollapsed && <span className="logo-text">HRMS</span>}
                    </div>

                    <button
                        type="button"
                        className="sidebar-toggle"
                        onClick={() => setIsCollapsed((prev) => !prev)}
                        aria-label="Toggle sidebar"
                    >
                        <span className="toggle-line" />
                        <span className="toggle-line" />
                        <span className="toggle-line" />
                    </button>
                </div>

                <nav className="nav-menu">
                    {menuItems.map((item, idx) => (
                        <NavLink
                            key={idx}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "nav-item active" : "nav-item"
                            }
                        >
                            <span className="icon">{item.icon}</span>

                            {/* normal label (visible when expanded) */}
                            {!isCollapsed && <span className="nav-label">{item.label}</span>}

                            {/* tooltip label (used when collapsed) */}
                            <span className="nav-tooltip">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="logout-section" onClick={() => setShowModal(true)}>
                    <FaSignOutAlt className="icon" />
                    {!isCollapsed && <span className="nav-label">Logout</span>}
                </div>
            </aside>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Confirm Logout</h3>
                        <p>Are you sure you want to logout?</p>

                        <div className="modal-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => setShowModal(false)}
                            >
                                Cancel
                            </button>
                            <button className="logout-btn" onClick={confirmLogout}>
                                Yes, Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Sidebar;
