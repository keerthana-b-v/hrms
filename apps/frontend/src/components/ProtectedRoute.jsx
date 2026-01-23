import { Navigate } from "react-router-dom"
import AdminDashboard from "../pages/Admin/AdminDashboard"
import HRDashboard from "../pages/HR/HRDashboard"
import EmployeeDashboard from "../pages/Employee/EmployeeDashboard"

export function RoleBasedRoute({ isAuthenticated, userRole, onLogout }) {
  // Only redirect to dashboard if authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Route to the correct dashboard based on user role
  switch (userRole) {
    case "admin":
      return <AdminDashboard userRole="admin" onLogout={onLogout} />
    case "hr":
      return <HRDashboard userRole="hr" onLogout={onLogout} />
    case "employee":
    case "manager":
      return <EmployeeDashboard userRole={userRole} onLogout={onLogout} />
    default:
      // If role is not recognized, redirect back to login
      return <Navigate to="/login" replace />
  }
}

export default RoleBasedRoute
