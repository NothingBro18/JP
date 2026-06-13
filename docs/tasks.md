# Placement Management System — Tasks Document

> **Version:** 1.0  
> **Status:** Draft  
> **Last Updated:** June 13, 2026

---

## Table of Contents

1. [Project Setup](#1-project-setup)
2. [Backend Implementation](#2-backend-implementation)
3. [Frontend Implementation](#3-frontend-implementation)
4. [Integration & Testing](#4-integration--testing)
5. [Deployment](#5-deployment)
6. [Task Execution Order](#6-task-execution-order)

---

## Task Overview

The project is broken into **30 tasks** across 5 phases. Each task is designed to be implemented independently, with clear inputs, outputs, and acceptance criteria. Tasks within a phase can be parallelized where indicated.

### Legend

| Icon | Meaning |
|------|---------|
| 🏗️ | Setup / Configuration |
| 🔙 | Backend |
| 🔝 | Frontend |
| 🔗 | Integration |
| 🧪 | Testing |
| 📦 | Deployment |

### Phases

| Phase | Tasks | Est. Effort |
|-------|-------|-------------|
| **Phase 1: Project Setup** | Tasks 1–5 | 2–3 hours |
| **Phase 2: Backend Core** | Tasks 6–16 | 8–12 hours |
| **Phase 3: Frontend Core** | Tasks 17–26 | 10–15 hours |
| **Phase 4: Integration & Polish** | Tasks 27–28 | 3–5 hours |
| **Phase 5: Testing & Documentation** | Tasks 29–30 | 2–4 hours |

**Total Estimated Time:** 25–39 hours

---

## Phase 1: Project Setup

### Task 1: Initialize Root Project 🏗️

**Description:** Create the root project directory, initialize Git, set up root `package.json` with workspace scripts, and create `.gitignore`, `.prettierrc`, `.eslintrc.js`.

**Files to Create:**
- `package.json` (root)
- `.gitignore`
- `.prettierrc`
- `.eslintrc.js`

**Acceptance Criteria:**
- [ ] Root `package.json` exists with `client` and `server` workspace scripts
- [ ] `.gitignore` ignores `node_modules`, `.env`, `dist`, `uploads/*`
- [ ] ESLint and Prettier configs are present

---

### Task 2: Initialize Backend (Express.js) 🏗️

**Description:** Scaffold the `server/` directory. Initialize `package.json`, install dependencies (express, mongoose, jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, express-validator, multer, dotenv), and create the server entry point.

**Files to Create:**
- `server/package.json`
- `server/server.js` (entry point with basic Express app)
- `server/.env.example`
- `server/config/env.js`
- `server/config/db.js`

**Dependencies:** `npm install express mongoose jsonwebtoken bcryptjs helmet cors express-rate-limit express-validator multer dotenv`

**Acceptance Criteria:**
- [ ] Server starts on port 5000 without errors
- [ ] MongoDB connection attempt is configured
- [ ] CORS, Helmet, JSON body parser middleware are applied
- [ ] `.env.example` has all required environment variables listed

---

### Task 3: Initialize Frontend (React + Vite) 🏗️

**Description:** Scaffold the `client/` directory using Vite's React template. Install dependencies (react-router-dom, axios, react-hook-form, recharts), configure Tailwind CSS, and set up the folder structure.

**Files to Create:**
- `client/` (via `npm create vite@latest`)
- `client/tailwind.config.js`
- `client/postcss.config.js`
- `client/src/main.jsx`
- `client/src/App.jsx`
- Directory structure: `components/`, `pages/`, `context/`, `hooks/`, `services/`, `utils/`, `assets/`, `routes/`

**Dependencies:** `react-router-dom axios react-hook-form recharts`

**Acceptance Criteria:**
- [ ] `npm run dev` starts the Vite dev server without errors
- [ ] Tailwind CSS is configured and test classes render
- [ ] Folder structure matches the design document

---

### Task 4: Create Backend Directory Structure 🏗️

**Description:** Create all backend directories and placeholder files to establish the MVC structure.

**Directories to Create:**
- `server/config/` — Done in Task 2
- `server/controllers/`
- `server/middleware/`
- `server/models/`
- `server/routes/`
- `server/services/`
- `server/validators/`
- `server/utils/`
- `server/seeds/`
- `server/uploads/`

**Acceptance Criteria:**
- [ ] All directories exist
- [ ] Each directory has an empty `index.js` or `.gitkeep`

---

### Task 5: Create Frontend Directory Structure 🏗️

**Description:** Create all frontend directories and placeholder components.

**Directories to Create:**
- `src/components/common/`
- `src/components/layout/`
- `src/components/ui/`
- `src/context/`
- `src/hooks/`
- `src/layouts/`
- `src/pages/admin/`
- `src/pages/student/`
- `src/pages/company/`
- `src/pages/public/`
- `src/routes/`
- `src/services/`
- `src/utils/`
- `src/assets/images/`

**Acceptance Criteria:**
- [ ] All directories exist
- [ ] Placeholder page files return basic React components

---

## Phase 2: Backend Implementation

### Task 6: Implement Utility Modules 🔙

**Description:** Create shared utility modules used across the backend.

**Files to Create:**
- `server/utils/ApiError.js` — Custom error class with static factory methods
- `server/utils/ApiResponse.js` — Standard success response builder
- `server/utils/asyncHandler.js` — Async route handler wrapper
- `server/utils/constants.js` — Enums (roles, application statuses, etc.)

**Acceptance Criteria:**
- [ ] `ApiError` has static methods: `badRequest()`, `unauthorized()`, `forbidden()`, `notFound()`, `conflict()`
- [ ] `ApiResponse.success()` returns `{ success, message, data, pagination }`
- [ ] `asyncHandler` wraps async functions and passes errors to `next()`
- [ ] Constants defined: `ROLES`, `APPLICATION_STATUS`, `JOB_STATUS`, `NOTIFICATION_TYPES`

---

### Task 7: Implement Middleware 🔙

**Description:** Create all Express middleware: authentication (JWT verification), role-based authorization, validation runner, file upload (multer), and global error handler.

**Files to Create:**
- `server/middleware/auth.js` — Verify JWT, attach `req.user`
- `server/middleware/role.js` — `authorize(...roles)` middleware factory
- `server/middleware/validate.js` — Run express-validator and format errors
- `server/middleware/upload.js` — Multer configuration for resumes and images
- `server/middleware/error.js` — Global error handler (Mongoose errors, JWT errors, etc.)

**Acceptance Criteria:**
- [ ] `auth` middleware decodes JWT and sets `req.user = { id, role }`
- [ ] `authorize` returns 403 if role doesn't match
- [ ] `validate` returns 400 with formatted field errors
- [ ] Multer configured for PDF (5MB) and images (2MB)
- [ ] Error handler catches Mongoose ValidationError, duplicate key, JWT errors

---

### Task 8: Implement Mongoose Models 🔙

**Description:** Create all Mongoose schemas and models as defined in the database design.

**Files to Create:**
- `server/models/User.js`
- `server/models/Student.js`
- `server/models/Company.js`
- `server/models/Job.js`
- `server/models/Application.js`
- `server/models/Placement.js`
- `server/models/Notification.js`
- `server/models/RefreshToken.js` — token string, userId ref, expiresAt (TTL index), isRevoked

**Acceptance Criteria:**
- [ ] All schemas match the design document exactly
- [ ] RefreshToken schema has TTL index on `expiresAt` for auto-cleanup
- [ ] Indexes are defined as per indexing strategy
- [ ] Virtuals or pre-save hooks are used where appropriate (e.g., password hashing on User)
- [ ] All references (`ref`) point to correct models

---

### Task 9: Implement Auth Routes & Controller 🔙

**Description:** Implement registration, login, logout, token refresh, and get-me endpoints with dual-token strategy.

**Files to Create/Modify:**
- `server/validators/authValidator.js`
- `server/controllers/authController.js`
- `server/services/authService.js`
- `server/services/tokenService.js` — JWT generation, verification, refresh token lifecycle
- `server/routes/authRoutes.js`

**Implementation Details:**

**Token Service (`tokenService.js`):**
- `generateAccessToken(userId, role)` — signs a JWT with `ACCESS_TOKEN_SECRET`, expiry `15m`, payload `{ id, role, type: 'access' }`
- `generateRefreshToken(userId)` — signs a JWT with `REFRESH_TOKEN_SECRET`, expiry `7d`, payload `{ id, jti: uuid, type: 'refresh' }`; stores record in RefreshToken collection
- `verifyAccessToken(token)` — decodes and verifies access token
- `verifyRefreshToken(token)` — decodes and verifies refresh token, checks DB for revocation
- `rotateRefreshToken(oldToken)` — revokes old refresh token in DB, generates new one
- `revokeRefreshToken(token)` — marks `isRevoked: true` for a specific token
- `revokeAllUserTokens(userId)` — revokes all refresh tokens for a user (used for force-logout)

**Register:** Validate input → hash password → create User → create Student/Company profile → generate access + refresh tokens → return both tokens + user

**Login:** Find user (with password) → compare bcrypt → generate access + refresh tokens → return both tokens + user

**Refresh:** Accept `{ refreshToken }` → verify token JWT signature → check token exists in DB & not revoked → rotate (revoke old, issue new pair) → return new access + refresh tokens

**Logout:** Accept `{ refreshToken }` → revoke it in DB → clear client-side tokens

**Get Me:** Find user by ID → populate profile (Student or Company) → return

**Acceptance Criteria:**
- [ ] POST `/api/v1/auth/register` creates user + profile and returns `{ accessToken, refreshToken, user }`
- [ ] POST `/api/v1/auth/login` validates credentials and returns `{ accessToken, refreshToken, user }`
- [ ] POST `/api/v1/auth/refresh` accepts valid refresh token, rotates it, and returns a new token pair
- [ ] POST `/api/v1/auth/logout` revokes the provided refresh token in DB
- [ ] GET `/api/v1/auth/me` returns authenticated user with populated profile
- [ ] Access token expires after 15 minutes; refresh after 7 days
- [ ] Using an already-rotated (revoked) refresh token returns 401
- [ ] Password is never returned in any response
- [ ] Validation errors return proper 400 responses

---

### Task 10: Implement Student CRUD 🔙

**Description:** Implement student management endpoints — list (admin), get (admin/student), update (student), delete (admin).

**Files to Create/Modify:**
- `server/validators/studentValidator.js`
- `server/controllers/studentController.js`
- `server/services/studentService.js`
- `server/routes/studentRoutes.js`

**Acceptance Criteria:**
- [ ] GET `/api/v1/students` returns paginated list (admin only)
- [ ] GET `/api/v1/students/:id` returns single student
- [ ] PUT `/api/v1/students/:id` updates only own profile (student)
- [ ] PUT `/api/v1/students/:id/resume` uploads resume file
- [ ] PUT `/api/v1/students/:id/profile-image` uploads profile photo
- [ ] DELETE `/api/v1/students/:id` soft-deletes or deletes the student
- [ ] Search, filter (department, cgpa), sort, and pagination work on list endpoint

---

### Task 11: Implement Company CRUD 🔙

**Description:** Implement company management endpoints — list, get, update, delete.

**Files to Create/Modify:**
- `server/validators/companyValidator.js`
- `server/controllers/companyController.js`
- `server/services/companyService.js`
- `server/routes/companyRoutes.js`

**Acceptance Criteria:**
- [ ] GET `/api/v1/companies` returns paginated list
- [ ] GET `/api/v1/companies/:id` returns single company
- [ ] PUT `/api/v1/companies/:id` updates own profile (company)
- [ ] PUT `/api/v1/companies/:id/logo` uploads company logo
- [ ] DELETE `/api/v1/companies/:id` deletes company (admin only)
- [ ] Search, pagination work on list endpoint

---

### Task 12: Implement Job CRUD 🔙

**Description:** Implement job management endpoints — list (with search/filter), get, create, update, delete.

**Files to Create/Modify:**
- `server/validators/jobValidator.js`
- `server/controllers/jobController.js`
- `server/services/jobService.js`
- `server/routes/jobRoutes.js`

**Acceptance Criteria:**
- [ ] GET `/api/v1/jobs` returns paginated, searchable, filterable jobs
- [ ] GET `/api/v1/jobs/:id` returns job with company details populated
- [ ] POST `/api/v1/jobs` creates a job (admin or company)
- [ ] PUT `/api/v1/jobs/:id` updates job (admin or job owner)
- [ ] DELETE `/api/v1/jobs/:id` deletes job
- [ ] Filters: status, department, minCGPA, location, salary range
- [ ] Search by title and company name
- [ ] Sorting by date, salary, title
- [ ] Students see only "Open" jobs; companies see their own jobs

---

### Task 13: Implement Application Management 🔙

**Description:** Implement application endpoints — apply, list (admin), list my apps (student), list by job (company), update status.

**Files to Create/Modify:**
- `server/validators/applicationValidator.js`
- `server/controllers/applicationController.js`
- `server/services/applicationService.js`
- `server/routes/applicationRoutes.js`

**Implementation Details:**
- Apply: Validate eligibility (CGPA, department, deadline, duplicate check) → create application → notify company
- Update status: Company shortlists/selects/rejects → auto-create placement if "Selected" → notify student

**Acceptance Criteria:**
- [ ] POST `/api/v1/applications` creates application after eligibility checks
- [ ] Duplicate application returns 409
- [ ] Ineligible students (CGPA, department, past deadline) get proper error
- [ ] GET `/api/v1/applications` — admin sees all
- [ ] GET `/api/v1/applications/my` — student sees own
- [ ] GET `/api/v1/applications/job/:jobId` — company sees applicants for their job
- [ ] PUT `/api/v1/applications/:id/status` updates status (with role checks)
- [ ] Status change to "Placed" creates Placement record

---

### Task 14: Implement Placement & Notification 🔙

**Description:** Implement placement endpoints and notification system.

**Files to Create/Modify:**
- `server/validators/placementValidator.js`
- `server/controllers/placementController.js`
- `server/services/placementService.js`
- `server/routes/placementRoutes.js`
- `server/controllers/notificationController.js`
- `server/services/notificationService.js`
- `server/routes/notificationRoutes.js`

**Acceptance Criteria:**
- [ ] GET `/api/v1/placements` — admin sees all placements (paginated)
- [ ] GET `/api/v1/placements/my` — student sees own placement
- [ ] GET `/api/v1/placements/company` — company sees their placements
- [ ] POST `/api/v1/placements` — admin creates placement
- [ ] Notification is created when application status changes
- [ ] GET `/api/v1/notifications` — user sees own notifications (latest first)
- [ ] PUT `/api/v1/notifications/:id/read` — marks as read
- [ ] PUT `/api/v1/notifications/read-all` — marks all as read

---

### Task 15: Implement Admin Stats & Reports 🔙

**Description:** Implement dashboard statistics and report generation endpoints.

**Files to Create/Modify:**
- `server/controllers/statsController.js`
- `server/services/statsService.js`
- `server/routes/statsRoutes.js`

**API Endpoints:**
- `GET /api/v1/stats/admin` — Total students, companies, jobs, applications, placements; department-wise placement stats
- `GET /api/v1/stats/student` — Total applications, shortlists, placement status
- `GET /api/v1/stats/company` — Total jobs posted, applicants, shortlists, selections

**Acceptance Criteria:**
- [ ] Admin stats return aggregated counts and department-wise breakdown
- [ ] Student stats show their application counts and current placement status
- [ ] Company stats show their job/applicant metrics
- [ ] Stats use MongoDB aggregation pipeline for efficiency

---

### Task 16: Create Seed Script & Register All Routes 🔙

**Description:** Create a database seed script (admin user, sample students, companies, jobs) and register all routes in the main server file.

**Files to Create/Modify:**
- `server/seeds/seed.js`
- Modify `server/server.js` or create `server/routes/index.js`

**Acceptance Criteria:**
- [ ] Seed script creates: 1 admin, 5 students, 3 companies, 6 jobs, some applications and placements
- [ ] Run with `npm run seed` from server directory
- [ ] All route modules are mounted in the Express app under `/api/v1`
- [ ] Server starts and all endpoints are reachable

---

## Phase 3: Frontend Implementation

### Task 17: Implement Axios Instance & Auth Service 🔝

**Description:** Create the Axios instance with interceptors and the auth service module.

**Files to Create:**
- `client/src/services/api.js` — Axios instance with base URL, token interceptor, error interceptor
- `client/src/services/authService.js` — login, register, logout, getMe

**Acceptance Criteria:**
- [ ] Axios instance has `baseURL` from env variable
- [ ] Request interceptor injects JWT from localStorage
- [ ] Response interceptor redirects to `/login` on 401
- [ ] Auth service has all required methods

---

### Task 18: Implement AuthContext & ProtectedRoute 🔝

**Description:** Create the AuthContext provider, useAuth hook, ProtectedRoute component, and role guard.

**Files to Create:**
- `client/src/context/AuthContext.jsx`
- `client/src/hooks/useAuth.js`
- `client/src/routes/ProtectedRoute.jsx`
- `client/src/routes/AppRoutes.jsx`

**Acceptance Criteria:**
- [ ] AuthContext provides: `user`, `token`, `loading`, `login()`, `register()`, `logout()`, `updateUser()`
- [ ] Token is persisted in localStorage and loaded on app init
- [ ] `useAuth` hook provides easy access to auth state
- [ ] `ProtectedRoute` redirects unauthenticated users to `/login`
- [ ] Role guard redirects wrong-role users
- [ ] Routes match the routing design
- [ ] App re-renders correctly on auth state changes

---

### Task 19: Implement UI Components 🔝

**Description:** Build all reusable UI components as defined in the component design.

**Files to Create (inside `src/components/ui/` and `src/components/common/`):**
- `ui/Button.jsx` — variants: primary, secondary, danger, ghost; sizes: sm, md, lg; loading state
- `ui/Input.jsx` — with label, error display, React Hook Form integration
- `ui/Select.jsx` — with label, options, error display
- `ui/Modal.jsx` — overlay, close on ESC/outside click, sizes
- `ui/Spinner.jsx` — configurable size and color
- `ui/Toast.jsx` — auto-dismiss, types: success, error, info, warning
- `ui/Badge.jsx` — status badges with color variants
- `ui/FileUpload.jsx` — drag-and-drop zone, preview, size validation
- `common/DataTable.jsx` — sortable columns, loading skeleton, empty state
- `common/Pagination.jsx` — page buttons, prev/next, page info
- `common/SearchBar.jsx` — search input with debounce
- `common/FilterDropdown.jsx` — filter select with optional clear
- `common/StatCard.jsx` — icon, title, value, trend indicator
- `common/ConfirmDialog.jsx` — confirmation modal with cancel/confirm
- `common/EmptyState.jsx` — icon, title, description, optional action button

**Acceptance Criteria:**
- [ ] All components render without errors
- [ ] Props are validated (defaultProps or PropTypes)
- [ ] Components are responsive
- [ ] Proper hover/focus/active states for interactive elements
- [ ] Loading states (skeleton/spinner) where applicable

---

### Task 20: Implement Layout Components 🔝

**Description:** Create the layout components — Sidebar, Navbar, and role-specific layouts.

**Files to Create:**
- `components/layout/Sidebar.jsx` — collapsible sidebar with role-based menu items
- `components/layout/Navbar.jsx` — top bar with user avatar, notifications bell, logout
- `components/layout/NotificationsBell.jsx` — bell icon with unread count badge
- `layouts/AdminLayout.jsx` — Sidebar + Navbar + `<Outlet />`
- `layouts/StudentLayout.jsx` — Student sidebar + Navbar + `<Outlet />`
- `layouts/CompanyLayout.jsx` — Company sidebar + Navbar + `<Outlet />`

**Sidebar Menu Items:**

**Admin:** Dashboard, Students, Companies, Jobs, Applications, Placements, Reports, Users

**Student:** Dashboard, Companies, Jobs, My Applications, My Profile

**Company:** Dashboard, My Jobs, Applicants, Company Profile, Reports

**Acceptance Criteria:**
- [ ] Sidebar is collapsible on mobile (hamburger menu)
- [ ] Active route is highlighted in sidebar
- [ ] Navbar shows user name and avatar
- [ ] Notifications bell shows unread count
- [ ] Layouts are responsive and use `<Outlet />` for nested routes

---

### Task 21: Implement Landing & Auth Pages 🔝

**Description:** Build the public-facing pages — Landing, Login, Register, and 404.

**Files to Create:**
- `pages/public/LandingPage.jsx` — Hero section, features grid, CTA buttons
- `pages/public/LoginPage.jsx` — Login form with email/password, link to register
- `pages/public/RegisterPage.jsx` — Register form with role selection, profile fields
- `pages/public/NotFoundPage.jsx` — 404 page with link to home

**Acceptance Criteria:**
- [ ] Landing page has compelling hero, features overview, and login/register CTAs
- [ ] Login form validates email format and required fields
- [ ] Register form shows different fields based on role (Student vs Company)
- [ ] Forms use React Hook Form with proper validation
- [ ] Errors from server are displayed on the form
- [ ] Successful login/register redirects to role-appropriate dashboard
- [ ] 404 page is informative with navigation options

---

### Task 22: Implement Admin Pages 🔝

**Description:** Build all admin-facing pages.

**Files to Create (inside `pages/admin/`):**
- `AdminDashboardPage.jsx` — Stat cards + charts (applications over time, department-wise placements)
- `StudentManagementPage.jsx` — Data table with search, filter, pagination + modal for student details
- `CompanyManagementPage.jsx` — Data table with search, pagination + modal
- `JobManagementPage.jsx` — Data table + create/edit modal
- `ApplicationManagementPage.jsx` — Filter by status tabs + data table
- `PlacementManagementPage.jsx` — Data table + create placement modal
- `ReportsPage.jsx` — Filters (department, date range) + charts + export button
- `UserManagementPage.jsx` — Data table of all users + deactivate/delete actions

**Acceptance Criteria:**
- [ ] Dashboard displays real stats from API with loading states
- [ ] Charts render correctly using Recharts
- [ ] All data tables have working search, sort, pagination
- [ ] Modals can create and edit records
- [ ] Confirm dialog appears before destructive actions
- [ ] Toast notifications show success/error feedback

---

### Task 23: Implement Student Pages 🔝

**Description:** Build all student-facing pages.

**Files to Create (inside `pages/student/`):**
- `StudentDashboardPage.jsx` — Welcome, stat cards (applications, shortlists, placement status), recent jobs
- `CompaniesPage.jsx` — Company cards with logo, name, website
- `JobListingsPage.jsx` — Filter panel (department, CGPA, location, salary) + search + job cards
- `JobDetailPage.jsx` — Full job details with eligibility badge and Apply button
- `MyApplicationsPage.jsx` — Filter by status tabs + application cards with timeline
- `StudentProfilePage.jsx` — Editable profile form + resume upload + photo upload + skills editor

**Acceptance Criteria:**
- [ ] Dashboard shows real student-specific stats
- [ ] Jobs can be filtered and searched
- [ ] Apply button checks eligibility before allowing application
- [ ] Already-applied jobs show "Applied" badge (no double apply)
- [ ] Application tracking shows status timeline
- [ ] Profile form saves correctly; file uploads work

---

### Task 24: Implement Company Pages 🔝

**Description:** Build all company-facing pages.

**Files to Create (inside `pages/company/`):**
- `CompanyDashboardPage.jsx` — Stat cards (jobs posted, applicants, shortlists) + recent activity
- `MyJobsPage.jsx` — Job list with create/edit/delete + job form modal
- `ApplicantsPage.jsx` — Job selector dropdown + applicant cards with action buttons (Shortlist, Select, Reject)
- `CompanyProfilePage.jsx` — Editable profile form + logo upload
- `CompanyReportsPage.jsx` — Stats summary for company's jobs + placement table

**Acceptance Criteria:**
- [ ] Dashboard shows real company-specific stats
- [ ] Jobs can be created, edited, and deleted
- [ ] Applicants page allows filtering by job and status
- [ ] Action buttons update application status correctly
- [ ] Selecting a student shows confirmation dialog

---

### Task 25: Implement Services (All API Services) 🔝

**Description:** Create all frontend API service modules.

**Files to Create (inside `src/services/`):**
- `authService.js` — Done in Task 17
- `studentService.js` — getStudents, getStudent, updateStudent, uploadResume, uploadProfileImage
- `companyService.js` — getCompanies, getCompany, updateCompany, uploadLogo
- `jobService.js` — getJobs, getJob, createJob, updateJob, deleteJob
- `applicationService.js` — getApplications, getMyApplications, getJobApplicants, apply, updateStatus
- `placementService.js` — getPlacements, getMyPlacement, getCompanyPlacements, createPlacement
- `notificationService.js` — getNotifications, markRead, markAllRead
- `statsService.js` — getAdminStats, getStudentStats, getCompanyStats

**Acceptance Criteria:**
- [ ] Each service module returns a promise from the Axios instance
- [ ] Methods have meaningful names matching the API endpoints
- [ ] Services are imported and used in pages/hooks

---

### Task 26: Implement Custom Hooks 🔝

**Description:** Create custom hooks for data fetching and state management.

**Files to Create (inside `src/hooks/`):**
- `useFetch.js` — Generic data fetching hook (loading, data, error, refetch)
- `useJobs.js` — Job listing with filters, search, pagination
- `useApplications.js` — Application management
- `useNotifications.js` — Notifications with auto-polling
- `useFileUpload.js` — File upload with progress tracking

**Acceptance Criteria:**
- [ ] `useFetch` can be used with any service function
- [ ] Hooks have loading, error, and success states
- [ ] Hooks support refetch/refresh
- [ ] Components using hooks render correctly

---

## Phase 4: Integration & Polish

### Task 27: Connect Frontend to Backend 🔗

**Description:** Wire up all frontend pages to call the actual backend API. Replace mock data with real API calls.

**Acceptance Criteria:**
- [ ] All pages fetch real data from the backend
- [ ] Loading spinners show during data fetches
- [ ] Error states are handled gracefully
- [ ] Toast notifications appear on success/error actions
- [ ] Cross-cutting concerns (auth check, token expiry) work end-to-end

---

### Task 28: Polish & Responsive Design 🔝

**Description:** Polish the UI — ensure all pages are fully responsive, add micro-interactions, fix styling edge cases.

**Acceptance Criteria:**
- [ ] All pages render correctly on mobile (320px), tablet (768px), and desktop (1920px)
- [ ] Sidebar collapses to hamburger on mobile
- [ ] Tables scroll horizontally on mobile
- [ ] Modals are centered and scrollable
- [ ] Hover states, transitions, and animations feel smooth
- [ ] Consistent spacing, typography, and color usage across all pages

---

## Phase 5: Testing & Documentation

### Task 29: Testing 🧪

**Description:** Create API testing checklist, frontend testing checklist, and manual test cases.

**Files to Create:**
- `docs/testing-checklist.md`

**Test Scenarios (Minimum):**

**Backend:**
- [ ] Register a student — success
- [ ] Register a company — success
- [ ] Register with duplicate email — error
- [ ] Login with valid credentials — returns token
- [ ] Login with wrong password — 401
- [ ] Access protected route without token — 401
- [ ] Student applies for a job — success
- [ ] Student applies twice — 409
- [ ] Company shortlists an applicant — status updated
- [ ] Admin views all placements — paginated
- [ ] Stats endpoint returns aggregated data

**Frontend:**
- [ ] Landing page renders correctly
- [ ] Login form validates empty fields
- [ ] Student can register and is redirected
- [ ] Admin can view student list
- [ ] Job search filters work
- [ ] Apply button disabled for ineligible students
- [ ] Responsive on mobile viewport

**Acceptance Criteria:**
- [ ] All backend endpoints pass manual testing
- [ ] All frontend flows pass manual testing
- [ ] Edge cases (duplicate applications, expired tokens, etc.) are covered

---

### Task 30: Documentation 📦

**Description:** Generate the final set of documentation files.

**Files to Create/Update:**
- `README.md` — Project overview, features, tech stack, installation, usage, deployment
- `.env.example` (if not already done)
- `docs/installation-guide.md` — Step-by-step setup instructions
- `docs/deployment-guide.md` — Deployment instructions for Render/ Railway/ VPS

**Acceptance Criteria:**
- [ ] README has clear project title, description, badges, and table of contents
- [ ] Installation guide covers: prerequisites, clone, install, env setup, seed DB, run
- [ ] Deployment guide covers: environment variables, build, deploy options
- [ ] All `.env` variables are documented

---

## Summary: Task Dependency Graph

```
Phase 1: Project Setup
  Task 1  (Root Setup)
  ├── Task 2  (Backend Init)
  │     └── Task 4  (Backend Structure)
  └── Task 3  (Frontend Init)
        └── Task 5  (Frontend Structure)

Phase 2: Backend
  Task 6  (Utils) ──→ Task 7  (Middleware)
  Task 8  (Models) ──→ Task 9  (Auth)
  Task 9  (Auth)
  ├── Task 10 (Students)
  ├── Task 11 (Companies)
  └── Task 12 (Jobs)
        └── Task 13 (Applications)
              └── Task 14 (Placements + Notifications)
  Task 15 (Stats)
  Task 16 (Seed + Routes)

Phase 3: Frontend
  Task 17 (Axios + Auth Service)
  ├── Task 18 (AuthContext + Routes)
  │     ├── Task 19 (UI Components)
  │     │     ├── Task 20 (Layouts)
  │     │     │     ├── Task 22 (Admin Pages)
  │     │     │     ├── Task 23 (Student Pages)
  │     │     │     └── Task 24 (Company Pages)
  │     │     └── Task 21 (Landing + Auth Pages)
  │     └── Task 25 (Services)
  │           └── Task 26 (Custom Hooks)
  └── (all of the above)

Phase 4: Integration
  Task 27 (Connect + Polish)
  Task 28 (Responsive Polish)

Phase 5: Testing & Docs
  Task 29 (Testing)
  Task 30 (Documentation)
```

---

## Execution Order (Recommended)

When the user approves, implement tasks **strictly in this order** within each phase. Tasks grouped by brackets [...] can be parallelized.

### Phase 1: Setup
1. Task 1 → Task 2 + Task 3 (parallel) → Task 4 + Task 5 (parallel)

### Phase 2: Backend
2. Task 6 → Task 7 → Task 8 → Task 9 → Task 10 + Task 11 + Task 12 (parallel) → Task 13 → Task 14 → Task 15 → Task 16

### Phase 3: Frontend
3. Task 17 → Task 18 → Task 19 → Task 20 → Task 21 + Task 22 + Task 23 + Task 24 (parallel) → Task 25 → Task 26

### Phase 4: Integration
4. Task 27 → Task 28

### Phase 5: Testing & Docs
5. Task 29 → Task 30

---

*End of Tasks Document*

*Next: Implementation Phase 1 — Task 1 awaits user approval*
