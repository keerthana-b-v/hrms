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
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import Logo from "../assets/react.svg";

import { getToken, getUserInfo } from "../utils/auth";

const roleBasedMenus = {
  admin: [
    { label: "Dashboard", icon: <FaHome />, path: "/admin/dashboard" },
    { label: "Employees", icon: <FaUsers />, path: "/admin/employees" },
    { label: "Departments", icon: <FaBuilding />, path: "/admin/departments" },
    {
      label: "Attendance",
      icon: <FaClipboardList />,
      path: "/admin/attendance",
    },
    { label: "Reports", icon: <FaChartBar />, path: "/admin/reports" },
    { label: "Settings", icon: <FaCog />, path: "/admin/settings" },
  ],

  hr: [
    { label: "Dashboard", icon: <FaHome />, path: "/hr/dashboard" },
    { label: "Employees", icon: <FaUsers />, path: "/hr/employees" },
    { label: "Onboarding", icon: <FaUserPlus />, path: "/hr/onboarding" },
    { label: "Attendance", icon: <FaClipboardList />, path: "/hr/attendance" },
  ],

  employee: [
    { label: "Dashboard", icon: <FaHome />, path: "/emp/dashboard" },
    { label: "Attendance", icon: <FaClipboardList />, path: "/emp/attendance" },
    // { label: "Leaves", icon: <FaCalendarAlt />, path: "/emp/leaves" },
    // { label: "Tasks", icon: <FaClipboardList />, path: "/emp/tasks" },
    // { label: "Documents", icon: <FaFileAlt />, path: "/emp/documents" },
    // { label: "Payroll", icon: <FaDollarSign />, path: "/emp/payroll" },
    // { label: "Performance", icon: <FaChartLine />, path: "/emp/performance" },
    // { label: "Settings", icon: <FaCog />, path: "/emp/settings" },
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

  const menuItems = roleBasedMenus[role] || roleBasedMenus.employee;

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
