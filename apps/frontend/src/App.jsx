import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// --- 1. Pages Imports ---
import LoginPage from "./pages/LoginPage";
import VerifyCode from "./pages/VerifyCodePage";
import ResetPassword from "./pages/ResetPasswordPage";

// HR Pages
import HRDashboard from "./pages/HR/HRDashboard";
import HREmployees from "./pages/HR/HREmployees";
// (optional placeholders)
import HRAttendance from "./pages/HR/Attendance";   // create later
import HROnboarding from "./pages/HR/HROnboarding";
import CompanyHierarchy from "./pages/HR/CompanyHierarchy";
import HRLeaves from "./pages/HR/HRLeaves";

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AdminEmployees from "./pages/Admin/Employees";
import AdminDepartments from "./pages/Admin/Departments";
import AdminReports from "./pages/Admin/Reports";
import AdminSettings from "./pages/Admin/Settings";
// (optional placeholders)
// import AdminAttendance from "./pages/Admin/AdminAttendance"; // create later

// Employee Pages
import EmployeeDashboard from "./pages/Employee/EmployeeDashboard";
import ManagerDashboard from "./pages/Manager/ManagerDashboard";
import AttendancePage from "./pages/Employee/Attendance"; // ✅ new
import OnboardingPage from "./pages/OnboardingPage";
import ComingSoon from "./pages/ComingSoon";
import LeaveRequest from "./pages/Employee/LeaveRequest";
import EmployeeDocuments from "./pages/Employee/Documents";
import Payroll from "./pages/Employee/Payroll";
import LeaveApprovals from "./pages/Manager/LeaveApprovals";
import HolidayCalendar from "./pages/HolidayCalendar";

// --- 2. Auth Utilities ---
import { getToken, getUserRole } from "./utils/auth";

// --- 3. Protected Route Wrapper ---
const RequireAuth = ({ children, allowedRoles }) => {
  const token = getToken();
  const userRole = getUserRole();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // ALLOW hr_intern for HR pages
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // If user is hr_intern but trying to access HR page, allow it if HR is allowed
    if (userRole === 'hr_intern' && allowedRoles.includes('hr')) {
      return children;
    }

    if (userRole === "admin") return <Navigate to="/admin/dashboard" replace />;
    if (userRole === "hr" || userRole === "hr_intern") return <Navigate to="/hr/dashboard" replace />;
    if (userRole === "employee" || userRole === "manager")
      return <Navigate to="/emp/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
};

// --- 4. Root Redirector ---
const RootRedirect = () => {
  const token = getToken();
  const userRole = getUserRole();

  if (!token) return <Navigate to="/login" replace />;

  switch (userRole) {
    case "admin":
      return <Navigate to="/admin/dashboard" replace />;
    case "hr":
    case "hr_intern": // Route intern to HR dashboard
      return <Navigate to="/hr/dashboard" replace />;
    case "employee":
      return <Navigate to="/emp/dashboard" replace />;
    case "manager":
      return <Navigate to="/manager/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-code" element={<VerifyCode />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* ROOT ROUTE */}
      <Route path="/" element={<RootRedirect />} />

      {/* ============================== */}
      {/* ADMIN ROUTES */}
      {/* ============================== */}
      <Route
        path="/admin/dashboard"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/employees"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminEmployees />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/departments"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminDepartments />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminReports />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminSettings />
          </RequireAuth>
        }
      />

      {/* ============================== */}
      {/* HR ROUTES */}
      {/* ============================== */}
      <Route
        path="/hr/dashboard"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <HRDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/employees"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <HREmployees />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/leaves"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <HRLeaves />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/attendance"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <HRAttendance />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/onboarding"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <HROnboarding />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/review/:id"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <HROnboarding />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/hierarchy"
        element={
          <RequireAuth allowedRoles={["hr", "admin", "manager"]}>
            <CompanyHierarchy />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/payroll"
        element={
          <RequireAuth allowedRoles={["hr", "admin"]}>
            <ComingSoon title="Payroll Processing" />
          </RequireAuth>
        }
      />

      {/* ============================== */}
      {/* EMPLOYEE & MANAGER ROUTES */}
      {/* ============================== */}
      <Route
        path="/emp/dashboard"
        element={
          <RequireAuth allowedRoles={["employee"]}>
            <EmployeeDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/manager/dashboard"
        element={
          <RequireAuth allowedRoles={["manager"]}>
            <ManagerDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/emp/attendance"
        element={
          <RequireAuth allowedRoles={["employee", "manager"]}>
            <AttendancePage />
          </RequireAuth>
        }
      />
      <Route
        path="/emp/documents"
        element={
          <RequireAuth allowedRoles={["employee"]}>
            <EmployeeDocuments />
          </RequireAuth>
        }
      />
      <Route
        path="/emp/payroll"
        element={
          <RequireAuth allowedRoles={["employee"]}>
            <Payroll />
          </RequireAuth>
        }
      />
      <Route
        path="/emp/leaves"
        element={
          <RequireAuth allowedRoles={["employee", "manager"]}>
            <LeaveRequest />
          </RequireAuth>
        }
      />
      <Route
        path="/manager/leaves"
        element={
          <RequireAuth allowedRoles={["manager", "admin", "hr"]}>
            <LeaveApprovals />
          </RequireAuth>
        }
      />
      <Route
        path="/onboarding"
        element={
          <RequireAuth allowedRoles={["employee", "manager"]}>
            <OnboardingPage />
          </RequireAuth>
        }
      />
      <Route
        path="/holidays"
        element={
          <RequireAuth allowedRoles={["admin", "hr", "manager", "employee", "hr_intern"]}>
            <HolidayCalendar />
          </RequireAuth>
        }
      />


      {/* CATCH ALL */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;





