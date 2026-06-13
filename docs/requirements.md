# Placement Management System — Requirements Document

> **Version:** 1.0  
> **Status:** Draft  
> **Last Updated:** June 13, 2026

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [User Roles & Personas](#3-user-roles--personas)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [UI/UX Requirements](#6-uiux-requirements)
7. [Security Requirements](#7-security-requirements)
8. [Data Requirements](#8-data-requirements)
9. [Integration Requirements](#9-integration-requirements)
10. [Constraints & Assumptions](#10-constraints--assumptions)
11. [Glossary](#11-glossary)

---

## 1. Project Overview

### 1.1 Purpose

The Placement Management System (PMS) is a web-based platform designed to streamline and automate the campus placement process for educational institutions. It bridges the gap between **students**, **recruiting companies**, and **college administration** (admins) by providing a single unified interface for job postings, applications, shortlisting, and placement tracking.

### 1.2 Goals

| Goal | Description |
|------|-------------|
| **Efficiency** | Reduce manual paperwork and email chains in the placement process |
| **Transparency** | Give students real-time visibility into job openings and application status |
| **Centralization** | Provide a single source of truth for all placement-related data |
| **Reporting** | Enable admins to generate placement statistics and reports |
| **Scalability** | Handle multiple departments, semesters, and recruiting cycles |

### 1.3 Target Users

- **Students** — enrolled in the institution seeking placements
- **Companies** — recruiters and HR personnel posting jobs and reviewing candidates
- **Admin** — placement officers and college administration managing the entire process

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client (React + Vite)                    │
│  ┌─────────────┐ ┌──────────────┐ ┌──────────────────────┐  │
│  │ Landing /   │ │ Dashboard    │ │ Profile / Settings   │  │
│  │ Auth Pages  │ │ Pages        │ │ Pages                │  │
│  └─────────────┘ └──────────────┘ └──────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Context API (Auth, Notification, Theme)                ││
│  │  Services Layer (Axios interceptors, API helpers)       ││
│  │  Custom Hooks (useAuth, useJobs, useApplications, etc.) ││
│  └─────────────────────────────────────────────────────────┘│
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP (REST JSON)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  Server (Node.js + Express)                  │
│  ┌─────────────┐ ┌──────────────┐ ┌──────────────────────┐  │
│  │ Routes       │ │ Middleware   │ │ Controllers          │  │
│  │ (RESTful)    │ │ (Auth, Role, │ │ (Request handlers)   │  │
│  │              │ │  Validation) │ │                      │  │
│  └─────────────┘ └──────────────┘ └──────────────────────┘  │
│  ┌─────────────┐ ┌──────────────┐ ┌──────────────────────┐  │
│  │ Models      │ │ Services     │ │ Validators           │  │
│  │ (Mongoose)  │ │ (Business    │ │ (express-validator)  │  │
│  │             │ │  Logic)      │ │                      │  │
│  └─────────────┘ └──────────────┘ └──────────────────────┘  │
└──────────────────────┬──────────────────────────────────────┘
                       │ MongoDB Driver
                       ▼
          ┌─────────────────────────────┐
          │      MongoDB Atlas / Local  │
          └─────────────────────────────┘
```

### 2.2 Tech Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend Framework | React 18 | UI library |
| Build Tool | Vite | Dev server & bundling |
| Routing | React Router DOM v6 | Client-side routing |
| Styling | Tailwind CSS 3 | Utility-first CSS framework |
| HTTP Client | Axios | API communication |
| Forms | React Hook Form | Form state & validation |
| State Management | Context API + useReducer | Global state |
| Backend | Node.js + Express.js | REST API server |
| Database | MongoDB + Mongoose | Data persistence & ODM |
| Auth | JWT (jsonwebtoken) + bcrypt | Authentication & password hashing |
| Validation | express-validator | Request payload validation |
| Security | Helmet, CORS, rate-limit | HTTP hardening |

---

## 3. User Roles & Personas

### 3.1 Admin

**Profile:** Placement officer or college administrator responsible for overseeing the entire placement process.

**Responsibilities:**
- Manage student and company registrations
- Post, edit, and remove job listings on behalf of companies
- Review and approve/reject applications and placements
- Generate and export placement reports and statistics
- Monitor system activity and user accounts

**Pain Points:**
- Currently using spreadsheets and email chains → error-prone
- Difficulty tracking which students have been placed where
- Hard to generate real-time statistics manually

### 3.2 Student

**Profile:** Enrolled student seeking job placements through the college.

**Responsibilities:**
- Register and maintain a placement profile (resume, skills, CGPA)
- Browse and search for available job openings
- Apply to jobs with their profile/resume
- Track application status (Applied → Shortlisted → Selected → Placed)
- Receive notifications about new jobs, shortlists, and results

**Pain Points:**
- Unclear when new jobs are posted
- No visibility into where they stand in the selection process
- Manual resume submission is repetitive

### 3.3 Company

**Profile:** Recruiter or HR representative from a company hiring through the institution.

**Responsibilities:**
- Register the company and set up a company profile
- Post job openings with eligibility criteria and deadlines
- View and filter student applicants
- Shortlist and select students for their roles
- View placement reports for their posted jobs

**Pain Points:**
- Hard to coordinate with multiple colleges
- No centralized way to manage applicants from this institution
- Manual shortlisting is time-consuming

---

## 4. Functional Requirements

### 4.1 Authentication & Authorization

| ID | Requirement | Priority | Actors |
|----|------------|----------|--------|
| FR-01 | Users shall register with name, email, password, and role (Student/Company) | High | Student, Company |
| FR-02 | Admins shall be seeded/created via a secure mechanism (not open registration) | High | Admin |
| FR-03 | Users shall log in with email and password; system returns a JWT token | High | All |
| FR-04 | Users shall log out; refresh token is revoked server-side, both tokens cleared client-side | Medium | All |
| FR-05 | Users shall reset forgotten passwords via email link | Low | Student, Company |
| FR-06 | All API routes shall be protected; role-based middleware restricts access | High | All |
| FR-07 | Access tokens shall expire after 15 minutes; refresh tokens after 7 days | High | All |
| FR-07b | The system shall support silent token refresh via a `/auth/refresh` endpoint | High | All |
| FR-07c | Refresh token rotation shall be used — each refresh invalidates the previous token | Medium | All |

### 4.2 Admin Features

| ID | Requirement | Priority |
|----|------------|----------|
| FR-08 | Admin shall view a dashboard with key metrics (total students, companies, jobs, applications, placements) | High |
| FR-09 | Admin shall view, search, filter, and paginate all registered students | High |
| FR-10 | Admin shall view, search, filter, and paginate all registered companies | High |
| FR-11 | Admin shall create, edit, and delete job listings | High |
| FR-12 | Admin shall view all applications with status filters | High |
| FR-13 | Admin shall approve or reject placement records | Medium |
| FR-14 | Admin shall view placement statistics (department-wise, company-wise, year-wise) | Medium |
| FR-15 | Admin shall generate and export reports as CSV/PDF | Medium |
| FR-16 | Admin shall delete or deactivate user accounts | High |

### 4.3 Student Features

| ID | Requirement | Priority |
|----|------------|----------|
| FR-17 | Student shall complete/update their profile including department, semester, CGPA, skills, phone, address | High |
| FR-18 | Student shall upload a resume (PDF file) | High |
| FR-19 | Student shall upload a profile photo | Medium |
| FR-20 | Student shall view a list of registered companies | Medium |
| FR-21 | Student shall browse all active job listings with search, filter (department, CGPA, location), and pagination | High |
| FR-22 | Student shall view detailed job information | High |
| FR-23 | Student shall apply for a job if eligible and not already applied | High |
| FR-24 | Student shall track their application status (Applied, Shortlisted, Selected, Rejected, Placed) | High |
| FR-25 | Student shall view their placement status (placed or unplaced) | Medium |
| FR-26 | Student shall receive notifications for new jobs, shortlists, and selection results | Medium |

### 4.4 Company Features

| ID | Requirement | Priority |
|----|------------|----------|
| FR-27 | Company shall complete/update company profile (name, website, email, phone, address, description) | High |
| FR-28 | Company shall upload a company logo | Medium |
| FR-29 | Company shall create new job postings with title, description, salary, location, eligibility, last date | High |
| FR-30 | Company shall edit their own job postings | High |
| FR-31 | Company shall delete their own job postings | High |
| FR-32 | Company shall view a list of applicants for each of their jobs | High |
| FR-33 | Company shall shortlist applicants | High |
| FR-34 | Company shall mark applicants as selected | High |
| FR-35 | Company shall view placement reports for their posted jobs | Low |

### 4.5 Job & Application Lifecycle

**Job Lifecycle:** Draft (optional) → Open → Closed (past deadline) → Filled

**Application Lifecycle:** Applied → Shortlisted → Selected → Placed | Rejected (at any stage)

### 4.6 Search, Filter, Pagination

| ID | Requirement | Priority |
|----|------------|----------|
| FR-36 | All list views (jobs, students, companies, applications) shall support pagination | High |
| FR-37 | Jobs shall be searchable by title, company name, and filterable by department, CGPA range, location, salary range | High |
| FR-38 | Students shall be searchable by name, roll number, department | High |
| FR-39 | Applications shall be filterable by status | High |
| FR-40 | All list views shall support sorting by relevant fields (date, name, CGPA, etc.) | Medium |

### 4.7 Notifications

| ID | Requirement | Priority |
|----|------------|----------|
| FR-41 | Students shall receive in-app notifications for new job postings matching their department | Medium |
| FR-42 | Students shall receive notifications when their application status changes | Medium |
| FR-43 | Companies shall receive notifications when a student applies to their job | Low |

---

## 5. Non-Functional Requirements

| ID | Requirement | Category |
|----|------------|----------|
| NFR-01 | The system shall respond to API requests within **500ms** (p95) under normal load | Performance |
| NFR-02 | The system shall support up to **500 concurrent users** | Scalability |
| NFR-03 | User passwords shall be hashed with bcrypt (salt rounds ≥ 10) | Security |
| NFR-04 | Access tokens shall use HS256 with a 15-minute expiry; refresh tokens with 7-day expiry | Security |
| NFR-05 | The frontend shall be **fully responsive** — mobile, tablet, and desktop | Usability |
| NFR-06 | The UI shall render initial page content within **2 seconds** on a standard broadband connection | Performance |
| NFR-07 | Input validation shall occur on both client (React Hook Form) and server (express-validator) | Reliability |
| NFR-08 | The system shall log all errors to a centralized location | Maintainability |
| NFR-09 | API responses shall follow a consistent JSON envelope format | Maintainability |
| NFR-10 | Code shall follow ES6+ syntax, DRY and SOLID principles | Maintainability |

---

## 6. UI/UX Requirements

| ID | Requirement | Priority |
|----|------------|----------|
| UI-01 | Landing page with hero, features overview, and CTA to login/register | High |
| UI-02 | Login and Register pages with form validation | High |
| UI-03 | **Sidebar navigation** for authenticated pages (role-specific menus) | High |
| UI-04 | **Top navbar** with user avatar, notifications bell, and logout | High |
| UI-05 | **Dashboard cards** showing key metrics (counts, charts) | High |
| UI-06 | **Data tables** with search, filter, sort, and pagination controls | High |
| UI-07 | **Modal forms** for creating/editing records | High |
| UI-08 | **Toast notifications** for success/error feedback | High |
| UI-09 | **Loading spinners** during data fetching | Medium |
| UI-10 | **Confirmation dialogs** before destructive actions | Medium |
| UI-11 | **Charts** (bar, pie, line) for placement statistics | Medium |
| UI-12 | **Responsive breakpoints:** mobile-first design | High |

### 6.1 Color Palette (Proposed)

| Token | Value | Usage |
|-------|-------|-------|
| `primary` | #2563EB (Blue-600) | Buttons, links, active states |
| `secondary` | #64748B (Slate-500) | Secondary buttons, badges |
| `success` | #16A34A (Green-600) | Placed, selected statuses |
| `warning` | #F59E0B (Amber-500) | Shortlisted, pending |
| `danger` | #DC2626 (Red-600) | Rejected, delete actions |
| `background` | #F8FAFC (Slate-50) | Page backgrounds |

### 6.2 Sidebar Navigation Structure

**Admin Sidebar:**
- Dashboard
- Students
- Companies
- Jobs
- Applications
- Placements
- Reports
- Users

**Student Sidebar:**
- Dashboard
- Companies
- Jobs
- My Applications
- My Profile

**Company Sidebar:**
- Dashboard
- My Jobs
- Applicants
- Company Profile
- Reports

---

## 7. Security Requirements

| ID | Requirement | Priority |
|----|------------|----------|
| SEC-01 | All API routes (except auth) shall require a valid JWT in the Authorization header | High |
| SEC-02 | Role-based middleware shall restrict access to authorized roles only | High |
| SEC-03 | Passwords shall be hashed using bcrypt (salt rounds: 10) | High |
| SEC-04 | HTTP headers shall be secured using Helmet middleware | High |
| SEC-05 | CORS shall be configured to allow only the frontend origin | High |
| SEC-06 | Rate limiting shall be applied (100 requests/15 min for general, 5 requests/15 min for auth) | Medium |
| SEC-07 | All user inputs shall be validated and sanitized on the server | High |
| SEC-08 | File uploads (resume, photos) shall be validated for type and size | Medium |
| SEC-09 | Environment variables shall store all secrets (never hardcoded) | High |
| SEC-10 | MongoDB injection prevention via Mongoose schema validation | High |
| SEC-11 | Refresh tokens shall be stored in the database with server-side revocation capability | High |
| SEC-12 | Access and refresh tokens shall use separate signing secrets (`ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`) | High |

---

## 8. Data Requirements

### 8.1 Data Models

See [Database Design](./design.md#3-database-design) for full schema definitions.

**Core Entities:**
1. **User** — authentication and role information
2. **Student** — extended profile linked to User
3. **Company** — extended profile linked to User
4. **Job** — job listing posted by a Company
5. **Application** — a Student's application to a Job
6. **Placement** — confirmed placement record
7. **Notification** — in-app notification for users
8. **RefreshToken** — server-side refresh token store for revocation and rotation

### 8.2 Data Relationships

```
User (1) ──── (1) Student
User (1) ──── (1) Company
Company (1) ──── (*) Job
Job (1) ──── (*) Application
Student (1) ──── (*) Application
Student (1) ──── (*) Placement
Job (1) ──── (*) Placement
Notification (*) ──── (1) User
RefreshToken (*) ──── (1) User
```

### 8.3 Data Retention

- Student and Company records shall persist after placement for reporting purposes
- Soft-delete preferred over hard-delete for audit trail
- Notifications may be pruned after 6 months
- Refresh tokens are auto-deleted by MongoDB TTL index after expiry

---

## 9. Integration Requirements

| ID | Requirement | Priority |
|----|------------|----------|
| INT-01 | File uploads (resume, photos) shall be stored locally in an `uploads/` directory | High |
| INT-02 | (Future) Cloud storage integration (S3, Cloudinary) | Low |

No third-party OAuth, email, or SMS integrations in v1 — these are deferred to future iterations.

---

## 10. Constraints & Assumptions

### Constraints

1. **Time:** The system should be built incrementally over multiple implementation cycles
2. **Budget:** No paid third-party services in v1 (local file storage, no email service)
3. **Hosting:** Must be deployable to a simple VPS or PaaS (e.g., Render, Railway, Vercel + MongoDB Atlas)
4. **Team:** Single developer implementing all features

### Assumptions

1. The institution has a single placement cycle per academic year
2. File uploads remain below 5MB for resumes and 2MB for images
3. The system starts with a pre-seeded admin account
4. Students and companies self-register; admin can approve/disable accounts
5. All users have access to a modern web browser (Chrome, Firefox, Edge, Safari)

---

## 11. Glossary

| Term | Definition |
|------|-----------|
| **Placement** | A confirmed job offer accepted by a student through the institution |
| **Shortlist** | The set of students a company selects for further evaluation (interviews, tests) |
| **CGPA** | Cumulative Grade Point Average — used as an eligibility filter |
| **JWT** | JSON Web Token — a compact, URL-safe token for authentication |
| **Access Token** | Short-lived JWT (15 min) used to authenticate API requests |
| **Refresh Token** | Longer-lived JWT (7 days) used to obtain new access tokens; stored in DB for revocation |
| **Token Rotation** | Security practice where each refresh token usage invalidates the previous refresh token |
| **bcrypt** | A password-hashing function designed for secure credential storage |
| **REST** | Representational State Transfer — an architectural style for APIs |
| **MVC** | Model-View-Controller — a software design pattern |
| **ODM** | Object Document Mapper (Mongoose) — maps MongoDB documents to application objects |
| **Soft Delete** | Marking a record as deleted without physically removing it from the database |

---

*End of Requirements Document*

*Next: [Design Document](./design.md)*
