# HR Management System (HRMS) - Project Documentation

## 1. Project Overview
This is a comprehensive HR Management System (HRMS) designed to automate and streamline employee lifecycle management, attendance tracking, leave management, and organizational hierarchy visualization.

- **Frontend**: React (Vite) with role-based dashboard layouts.
- **Backend**: Python (Flask) using SQLAlchemy for ORM and PostgreSQL for data storage.
- **Auth**: JWT-based token authentication with bcrypt password hashing.
- **Notifications**: Integrated email system using Flask-Mail.

---

## 2. Core Modules & Features

### A. Authentication & User Management
*   **Role-Based Access Control (RBAC)**: Supports roles like `Admin`, `HR`, `HR Intern`, `Manager`, and `Employee`.
*   **Secure Login**: JWT-based authentication flow.
*   **Password Security**: Bcrypt hashing and secure password reset flow (OTP/Verify Code).
*   **Quick Setup**: Bulk/Quick registration of employees by HR.

### B. Employee Onboarding & Profiles
*   **Self-Service Onboarding**: New hires can fill in personal, contact, and employment details independently.
*   **Document Upload**: Securely upload and store identification and academic documents.
*   **Profile Management**: Employee profile viewing and editing (Personal info, Emergency contacts).
*   **Review Flow**: HR approval workflow for onboarding submissions.

### C. Attendance & Leave Management
*   **Attendance Tracking**: Check-in/Check-out system with duration calculation and history.
*   **Leave Application**: Employees can apply for different leave types (Sick, Casual, etc.).
*   **Workflow Engine**: Managers/HR can review, approve, or reject leave requests.
*   **Balance Tracking**: Automated tracking of leave balances.

### D. HR & Administrative Tools
*   **Admin Dashboard**: Statistical overview of headcount, attendance, and pending tasks.
*   **Employee Directory**: Searchable list of all staff with detailed filter capabilities.
*   **Company Hierarchy**: Organizational chart visualization (Departmental/Managerial structure).
*   **Notifications**: Real-time alerts for status updates and email-driven alerts for critical actions.

### E. Compensation & Payroll
*   **Payroll Overview**: Visualization of salary structures and compensation details.
*   **Settings**: Administrative configuration for departments, job titles, and roles.

---

## 3. Project Status & Completion

### **Current Status**: Functional MVP (Minimum Viable Product)
The project is currently in a functional state with core flows (Auth, Onboarding, Attendance) working end-to-end.

### **Implementation Progress**:
| Module | Completion % | Status |
| :--- | :--- | :--- |
| **Authentication & RBAC** | 95% | Fully implemented with secure routing. |
| **Employee Onboarding** | 90% | Forms and document uploads are functional. |
| **Attendance Logic** | 85% | Check-in/out and history tracking is active. |
| **Leave Management** | 80% | Backend logic done; Frontend review pages in polish phase. |
| **HR Dashboard/Analytics** | 75% | Metrics and basic charts are available. |
| **Company Hierarchy** | 60% | Basic visualization implemented. |
| **Payroll Processing** | 40% | Basic views done; automated processing pending. |

---

## 4. Technical Architecture
- **API Architecture**: RESTful API structure with modular Blueprints in Flask.
- **Database Schema**: Dynamic models for Departments, Job Titles, Users, Roles, Profiles, and AttendanceRecords.
- **Security**: Token-based protection for all sensitive endpoints.
- **Deployment Ready**: Includes scripts for database initialization, seeding, and production-like environment configuration.
