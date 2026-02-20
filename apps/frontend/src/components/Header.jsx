// "use client"

// import "../styles/Header.css"

// function Header({ onLogout }) {
//   return (
//     <header className="header">
//       <div className="header-left">
//         <h1>HR System</h1>
//       </div>
//       <div className="header-right">
//         <button onClick={onLogout} className="btn-logout">
//           Logout
//         </button>
//       </div>
//     </header>
//   )
// }

// export default Header

import { useState, useEffect } from "react"
import { getUserInfo } from "../utils/auth"
import "../styles/Header.css"

function Header({ onLogout, onToggleSidebar }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const info = getUserInfo()
    setUser(info)
  }, [])

  const getHeaderStyle = () => {
    if (!user) return {}

    switch (user.access_level) {
      case 3: // Admin / HR Head
        return { backgroundColor: "#7f1d1d", color: "white" } // Deep Red
      case 2: // Manager
        return { backgroundColor: "#4c1d95", color: "white" } // Dark Purple
      case 1: // Employee / Intern
      default:
        // Check if role is Intern specifically to maybe show a lighter variant
        if (user.role === 'hr_intern') {
          return { backgroundColor: "#f8fafc", color: "#1e293b", borderBottom: "1px solid #e2e8f0" } // Off-white
        }
        return { backgroundColor: "#ffffff", color: "#1e293b", borderBottom: "1px solid #e2e8f0" } // Pure White
    }
  }

  const headerStyle = getHeaderStyle()
  // Adjust span behavior for hamburger based on color
  const spanColor = user?.access_level > 1 ? "white" : "#1e293b"

  return (
    <header className="header" style={headerStyle} role="banner">
      <div className="header-left">
        <button
          className="hamburger-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar menu"
          aria-expanded="false"
        >
          <span style={{ backgroundColor: spanColor }}></span>
          <span style={{ backgroundColor: spanColor }}></span>
          <span style={{ backgroundColor: spanColor }}></span>
        </button>
        <h1 style={{ color: headerStyle.color }}>HR App</h1>
      </div>
      <div className="header-right">
        {user && (
          <div className="user-badge" style={{ marginRight: '15px', fontSize: '0.85rem', opacity: 0.8 }}>
            {user.full_name} ({user.role})
          </div>
        )}
        <div className="profile-section">
          <button
            className="profile-btn"
            style={{ borderColor: headerStyle.color }}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            aria-label="Open profile menu"
            aria-expanded={showProfileMenu}
          >
            <img src="/placeholder-user.jpg" alt="User profile" className="avatar" width="40" height="40" />
          </button>
          {showProfileMenu && (
            <div className="profile-menu" role="menu">
              <button onClick={onLogout} className="profile-menu-item logout-btn" role="menuitem">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}


export default Header
