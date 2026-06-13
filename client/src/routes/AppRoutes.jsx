import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import StudentLayout from '../layouts/StudentLayout';
import CompanyLayout from '../layouts/CompanyLayout';

// Public pages
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Admin pages
import AdminDashboardPage from '../pages/admin/DashboardPage';
import StudentManagementPage from '../pages/admin/StudentManagementPage';
import CompanyManagementPage from '../pages/admin/CompanyManagementPage';
import JobManagementPage from '../pages/admin/JobManagementPage';
import ApplicationManagementPage from '../pages/admin/ApplicationManagementPage';
import PlacementManagementPage from '../pages/admin/PlacementManagementPage';
import AdminReportsPage from '../pages/admin/ReportsPage';
import UserManagementPage from '../pages/admin/UserManagementPage';

// Student pages
import StudentDashboardPage from '../pages/student/StudentDashboardPage';
import CompaniesPage from '../pages/student/CompaniesPage';
import JobListingsPage from '../pages/student/JobListingsPage';
import JobDetailPage from '../pages/student/JobDetailPage';
import MyApplicationsPage from '../pages/student/MyApplicationsPage';
import StudentProfilePage from '../pages/student/StudentProfilePage';

// Company pages
import CompanyDashboardPage from '../pages/company/CompanyDashboardPage';
import MyJobsPage from '../pages/company/MyJobsPage';
import ApplicantsPage from '../pages/company/ApplicantsPage';
import CompanyProfilePage from '../pages/company/CompanyProfilePage';
import CompanyReportsPage from '../pages/company/CompanyReportsPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* ── Public Routes ──────────────────────────────────────── */}
      <Route element={<PublicLayout />}>
        <Route
          path="/"
          element={
            <PublicOnlyRoute>
              <LandingPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          }
        />
      </Route>

      {/* ── Admin Routes (Protected + admin-only) ──────────────── */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="students" element={<StudentManagementPage />} />
        <Route path="companies" element={<CompanyManagementPage />} />
        <Route path="jobs" element={<JobManagementPage />} />
        <Route path="applications" element={<ApplicationManagementPage />} />
        <Route path="placements" element={<PlacementManagementPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="users" element={<UserManagementPage />} />
      </Route>

      {/* ── Student Routes (Protected + student-only) ──────────── */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboardPage />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="jobs" element={<JobListingsPage />} />
        <Route path="jobs/:id" element={<JobDetailPage />} />
        <Route path="applications" element={<MyApplicationsPage />} />
        <Route path="profile" element={<StudentProfilePage />} />
      </Route>

      {/* ── Company Routes (Protected + company-only) ──────────── */}
      <Route
        path="/company"
        element={
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CompanyDashboardPage />} />
        <Route path="my-jobs" element={<MyJobsPage />} />
        <Route path="my-jobs/:jobId/applicants" element={<ApplicantsPage />} />
        <Route path="profile" element={<CompanyProfilePage />} />
        <Route path="reports" element={<CompanyReportsPage />} />
      </Route>

      {/* ── 404 ─────────────────────────────────────────────────── */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
