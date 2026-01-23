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

"use client"

import { useState } from "react"
import "../styles/Header.css"

function Header({ onLogout, onToggleSidebar }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  return (
    <header className="header" role="banner">
      <div className="header-left">
        <button
          className="hamburger-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar menu"
          aria-expanded="false"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <h1>HR App</h1>
      </div>
      <div className="header-right">
        <div className="profile-section">
          <button
            className="profile-btn"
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
