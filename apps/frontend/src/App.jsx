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

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard";
// (optional placeholders)
// import AdminAttendance from "./pages/Admin/AdminAttendance"; // create later

// Employee Pages
import EmployeeDashboard from "./pages/Employee/EmployeeDashboard";
import AttendancePage from "./pages/Employee/Attendance"; // ✅ new
import OnboardingPage from "./pages/OnboardingPage";

// --- 2. Auth Utilities ---
import { getToken, getUserRole } from "./utils/auth";

// --- 3. Protected Route Wrapper ---
const RequireAuth = ({ children, allowedRoles }) => {
  const token = getToken();
  const userRole = getUserRole();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    if (userRole === "admin") return <Navigate to="/admin/dashboard" replace />;
    if (userRole === "hr") return <Navigate to="/hr/dashboard" replace />;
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
      return <Navigate to="/hr/dashboard" replace />;
    case "employee":
    case "manager":
      return <Navigate to="/emp/dashboard" replace />;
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
      {/* <Route
        path="/admin/attendance"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminAttendance />
          </RequireAuth>
        }
      /> */}
      {/* more admin routes ... */}

      {/* ============================== */}
      {/* HR ROUTES */}
      {/* ============================== */}
      <Route
        path="/hr/dashboard"
        element={
          <RequireAuth allowedRoles={["hr"]}>
            <HRDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/employees"
        element={
          <RequireAuth allowedRoles={["hr"]}>
            <HREmployees />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/attendance"
        element={
          <RequireAuth allowedRoles={["hr"]}>
            <HRAttendance />
          </RequireAuth>
        }
      />
      <Route
        path="/hr/onboarding"
        element={
          <RequireAuth allowedRoles={["hr"]}>
            <HROnboarding />
          </RequireAuth>
        }
      />
      {/* more HR routes ... */}

      {/* ============================== */}
      {/* EMPLOYEE ROUTES */}
      {/* ============================== */}
      <Route
        path="/emp/dashboard"
        element={
          <RequireAuth allowedRoles={["employee", "manager"]}>
            <EmployeeDashboard />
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
        path="/onboarding"
        element={
          <RequireAuth allowedRoles={["employee", "manager"]}>
            <OnboardingPage />
          </RequireAuth>
        }
      />

      {/* CATCH ALL */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;





