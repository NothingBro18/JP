# Placement Management System — Design Document

> **Version:** 1.0  
> **Status:** Draft  
> **Last Updated:** June 13, 2026

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Frontend Architecture](#2-frontend-architecture)
3. [Database Design](#3-database-design)
4. [API Design](#4-api-design)
5. [Authentication Flow](#5-authentication-flow)
6. [Component Tree](#6-component-tree)
7. [Routing Design](#7-routing-design)
8. [Data Flow](#8-data-flow)
9. [File Upload Strategy](#9-file-upload-strategy)
10. [Error Handling Strategy](#10-error-handling-strategy)

---

## 1. System Architecture

### 1.1 Three-Tier Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                       PRESENTATION TIER                          │
│                    (React 18 + Vite + Tailwind)                   │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │
│  │ Auth UI  │  │Dashboard │  │ Job UI   │  │ Profile UI    │   │
│  │ Pages    │  │  Pages   │  │  Pages   │  │   Pages       │   │
│  └──────────┘  └──────────┘  └──────────┘  └───────────────┘   │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐   │
│  │  Context API (AuthContext, NotificationContext)            │   │
│  │  Custom Hooks (useAuth, useJobs, useApplications, etc.)   │   │
│  │  Axios Instance (baseURL, interceptors, token injection)  │   │
│  └───────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬───────────────────────────────────┘
                               │ HTTPS / REST JSON
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│                       APPLICATION TIER                           │
│                    (Node.js + Express.js)                         │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │
│  │ Routes/  │→│Middleware│→│Controllers│→│ Services       │   │
│  │ Routers  │  │Auth, Role│  │(thin)    │  │(business logic)│   │
│  │          │  │Validation│  │          │  │                │   │
│  └──────────┘  └──────────┘  └──────────┘  └───────────────┘   │
│                                                  │                │
│  ┌──────────┐  ┌──────────┐                     ▼                │
│  │Utils     │  │Config    │              ┌───────────────┐       │
│  │(helpers) │  │(env, DB) │              │ Models        │       │
│  └──────────┘  └──────────┘              │ (Mongoose)    │       │
│                                          └───────┬───────┘       │
└──────────────────────────────────────────┬───────┼───────────────┘
                                           │       │
                                           ▼       ▼
┌──────────────────────────────────────────────────────────────────┐
│                       DATA TIER                                  │
│                    (MongoDB + Mongoose ODM)                      │
│                                                                   │
│  Collections: Users, Students, Companies, Jobs, Applications,    │
│               Placements, Notifications, RefreshTokens             │
└──────────────────────────────────────────────────────────────────┘
```

### 1.2 Directory Structure

```
placement-management-system/
├── client/                          # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # Static assets (images, icons)
│   │   │   └── images/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── common/              # Shared components (Button, Modal, Table, etc.)
│   │   │   ├── layout/              # Layout components (Sidebar, Navbar, Footer)
│   │   │   └── ui/                  # Atomic UI components (Spinner, Toast, etc.)
│   │   ├── context/                 # React Context providers
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── layouts/                 # Page layout wrappers
│   │   ├── pages/                   # Page-level components
│   │   │   ├── admin/               # Admin-specific pages
│   │   │   ├── student/             # Student-specific pages
│   │   │   ├── company/             # Company-specific pages
│   │   │   └── public/              # Public pages (Landing, Auth)
│   │   ├── routes/                  # Route definitions + ProtectedRoute
│   │   ├── services/                # Axios API service modules
│   │   └── utils/                   # Utility functions
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── server/                          # Express.js Backend
│   ├── config/                      # Configuration files
│   │   ├── db.js                    # MongoDB connection
│   │   └── env.js                   # Environment variable loader
│   ├── controllers/                 # Request handlers (thin)
│   ├── middleware/                   # Express middleware
│   │   ├── auth.js                  # JWT authentication
│   │   ├── role.js                  # Role-based authorization
│   │   ├── validate.js              # Validation middleware
│   │   ├── upload.js                # File upload middleware (multer)
│   │   └── error.js                 # Global error handler
│   ├── models/                      # Mongoose schemas & models
│   ├── routes/                      # Express route definitions
│   ├── services/                    # Business logic layer
│   ├── validators/                  # express-validator rules
│   ├── utils/                       # Helper functions
│   │   ├── ApiError.js              # Custom error classes
│   │   ├── ApiResponse.js           # Standard response builder
│   │   └── constants.js             # Enums, constants
│   ├── uploads/                     # Uploaded files directory
│   ├── seeds/                       # Database seed scripts
│   ├── server.js                    # Entry point
│   ├── package.json
│   └── .env.example
│
├── docs/                            # Project documentation
│   ├── requirements.md
│   ├── design.md
│   └── tasks.md
├── .gitignore
├── .prettierrc
├── .eslintrc.js
├── package.json                     # Root package.json (workspace scripts)
└── README.md
```

---

## 2. Frontend Architecture

### 2.1 State Management Strategy

| State Type | Technology | Scope |
|-----------|-----------|-------|
| Auth State | `AuthContext` + `useReducer` | Global — user, token, role |
| Notification State | `NotificationContext` | Global — toast queue |
| Server Data | Custom hooks (`useSWR`-like pattern) | Local to page/component |
| Form State | React Hook Form | Local to form |
| UI State | `useState` | Local to component |

**Reasoning:** Context API with `useReducer` is sufficient for this project's complexity. Redux would be over-engineering. Custom hooks encapsulate data fetching with loading/error states.

### 2.2 Service Layer Pattern

Each API domain gets a dedicated service module:

```javascript
// src/services/authService.js
import api from './api';  // Axios instance

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};
```

```javascript
// src/services/api.js — Axios Instance
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — inject JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401 with silent refresh, normalize errors
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not a refresh/login request and not already retried
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes('/auth/refresh') &&
      !originalRequest.url.includes('/auth/login')
    ) {
      if (isRefreshing) {
        // Queue requests while a refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          { refreshToken }
        );

        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);

        processQueue(null, data.data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default api;
```

### 2.3 Custom Hooks Pattern

```javascript
// src/hooks/useFetch.js — Generic data fetching hook
function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchFn()
      .then((res) => { if (!cancelled) setData(res.data); })
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, deps);

  return { data, loading, error };
}
```

---

## 3. Database Design

### 3.1 Entity-Relationship Diagram (Text)

```
┌──────────────────┐          ┌─────────────────────┐
│      User        │          │      Student         │
│──────────────────│          │──────────────────────│
│ _id              │◄─────────│ _id                  │
│ name             │    1:1   │ userId (ref: User)   │
│ email            │          │ rollNumber (unique)  │
│ password (hash)  │          │ department           │
│ role [admin,     │          │ semester             │
│       student,   │          │ cgpa                 │
│       company]   │          │ skills [string]      │
│ isActive         │          │ phone                │
│ createdAt        │          │ address              │
│ updatedAt        │          │ resume (URL)         │
└──────────────────┘          │ profileImage (URL)   │
        │                     │ createdAt / updatedAt│
        │ 1:1                 └──────────┬───────────┘
        │                                │
        ▼                                ▼
┌──────────────────┐          ┌─────────────────────┐
│     Company      │          │    Application       │
│──────────────────│          │──────────────────────│
│ _id              │          │ _id                  │
│ userId (ref)     │          │ studentId (ref)      │
│ companyName      │          │ jobId (ref)          │
│ website          │          │ appliedDate          │
│ email            │          │ status [Applied,     │
│ phone            │          │        Shortlisted,  │
│ address          │          │        Selected,     │
│ description      │          │        Rejected,     │
│ logo (URL)       │          │        Placed]       │
│ createdAt/upd    │          │ createdAt / updatedAt│
└────────┬─────────┘          └──────────┬───────────┘
         │                               │
         │ 1:N                           │ N:M
         ▼                               │
┌──────────────────┐                     │
│       Job        │                     │
│──────────────────│◄────────────────────┘
│ _id              │
│ companyId (ref)  │
│ title            │
│ description      │
│ salary           │
│ location         │
│ eligibility      │    ┌─────────────────────┐
│   - department   │    │     Placement        │
│   - minCGPA      │    │──────────────────────│
│ lastDate         │    │ _id                  │
│ status [Open,    │    │ studentId (ref)      │
│        Closed,   │    │ companyId (ref)      │
│        Filled]   │    │ jobId (ref)          │
│ createdAt/upd    │    │ placementDate        │
└──────────────────┘    │ package (LPA)        │
                         │ createdAt / updatedAt│
                         └──────────────────────┘

┌──────────────────────┐          ┌───────────────────────┐
│    Notification       │          │     RefreshToken       │
│───────────────────────│          │───────────────────────│
│ _id                   │          │ _id                    │
│ userId (ref: User)    │          │ userId (ref: User)     │
│ title                 │          │ token (string, unique) │
│ message               │          │ expiresAt (Date)       │
│ type [info, success,  │          │ isRevoked (boolean)    │
│       warning, error]  │          │ createdAt              │
│ isRead (boolean)      │          └───────────────────────┘
│ link (optional URL)   │
│ createdAt             │
└───────────────────────┘
```

### 3.2 Mongoose Schemas

#### User Schema

```javascript
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,  // Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['admin', 'student', 'company'],
      required: [true, 'Role is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);
```

#### Student Schema

```javascript
const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: 1,
      max: 8,
    },
    cgpa: {
      type: Number,
      required: [true, 'CGPA is required'],
      min: 0,
      max: 10,
    },
    skills: [String],
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    resume: { type: String, default: '' },   // File path/URL
    profileImage: { type: String, default: '' },
  },
  { timestamps: true }
);
```

#### Company Schema

```javascript
const companySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    website: { type: String, trim: true },
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    description: { type: String, trim: true },
    logo: { type: String, default: '' },
  },
  { timestamps: true }
);
```

#### Job Schema

```javascript
const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    salary: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    eligibility: {
      department: [String],  // Allowed departments; empty = all
      minCGPA: { type: Number, default: 0 },
    },
    lastDate: {
      type: Date,
      required: [true, 'Last date to apply is required'],
    },
    status: {
      type: String,
      enum: ['Open', 'Closed', 'Filled'],
      default: 'Open',
    },
  },
  { timestamps: true }
);
```

#### Application Schema

```javascript
const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Selected', 'Rejected', 'Placed'],
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate applications
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });
```

#### Placement Schema

```javascript
const placementSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    placementDate: {
      type: Date,
      default: Date.now,
    },
    package: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);
```

#### Notification Schema

```javascript
const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['info', 'success', 'warning', 'error'],
      default: 'info',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String, default: '' },
  },
  { timestamps: true }
);
```

#### RefreshToken Schema

```javascript
const refreshTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  token: {
    type: String,
    required: true,
    unique: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  isRevoked: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

// Automatically remove expired tokens — TTL index
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

### 3.3 Indexing Strategy

| Collection | Index | Purpose |
|-----------|-------|---------|
| User | `{ email: 1 }` (unique) | Fast login lookup |
| User | `{ role: 1 }` | Filter users by role |
| Student | `{ rollNumber: 1 }` (unique) | Dedup check |
| Student | `{ department: 1, cgpa: -1 }` | Filter/sort students |
| Student | `{ userId: 1 }` (unique) | Join with User |
| Company | `{ userId: 1 }` (unique) | Join with User |
| Job | `{ companyId: 1 }` | Jobs by company |
| Job | `{ status: 1, lastDate: -1 }` | Active jobs sorted by deadline |
| Job | `{ title: 'text', 'companyName': 'text' }` | Full-text search |
| Application | `{ studentId: 1, jobId: 1 }` (unique) | Prevent duplicates |
| Application | `{ jobId: 1, status: 1 }` | Filter by job & status |
| Notification | `{ userId: 1, isRead: 1, createdAt: -1 }` | User's unread notifications |
| RefreshToken | `{ token: 1 }` (unique) | Fast lookup by token value |
| RefreshToken | `{ expiresAt: 1 }` (TTL) | Auto-delete expired tokens |

---

## 4. API Design

### 4.1 Base URL

```
http://localhost:5000/api/v1
```

### 4.2 API Response Envelope

**Success Response:**
```json
{
  "success": true,
  "message": "Jobs fetched successfully",
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email" }
  ]
}
```

### 4.3 Complete API Endpoint Table

#### Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| POST | `/register` | No | Student, Company | Register new user + profile |
| POST | `/login` | No | All | Login, returns access + refresh tokens |
| POST | `/refresh` | No | All | Exchange valid refresh token for new access + refresh tokens |
| POST | `/logout` | Yes | All | Revoke refresh token |
| GET | `/me` | Yes | All | Get current user + profile data |

#### Students (`/api/v1/students`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/` | Yes | Admin | Get all students (paginated, filterable) |
| GET | `/:id` | Yes | Admin, Student | Get single student |
| PUT | `/:id` | Yes | Student | Update own profile |
| PUT | `/:id/resume` | Yes | Student | Upload resume |
| PUT | `/:id/profile-image` | Yes | Student | Upload profile photo |
| DELETE | `/:id` | Yes | Admin | Delete student (soft) |

#### Companies (`/api/v1/companies`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/` | Yes | Admin, Student | Get all companies (paginated) |
| GET | `/:id` | Yes | All | Get single company |
| PUT | `/:id` | Yes | Company | Update own profile |
| PUT | `/:id/logo` | Yes | Company | Upload logo |
| DELETE | `/:id` | Yes | Admin | Delete company |

#### Jobs (`/api/v1/jobs`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/` | Yes | All | Get all jobs (paginated, filtered, searchable) |
| GET | `/:id` | Yes | All | Get single job with company details |
| POST | `/` | Yes | Admin, Company | Create a job |
| PUT | `/:id` | Yes | Admin, Company | Update job (own only for company) |
| DELETE | `/:id` | Yes | Admin, Company | Delete job |

#### Applications (`/api/v1/applications`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/` | Yes | Admin | Get all applications (filtered) |
| GET | `/my` | Yes | Student | Get student's own applications |
| GET | `/job/:jobId` | Yes | Company | Get applicants for a job |
| POST | `/` | Yes | Student | Apply for a job |
| PUT | `/:id/status` | Yes | Admin, Company | Update application status |

#### Placements (`/api/v1/placements`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/` | Yes | Admin | Get all placements (filtered) |
| GET | `/my` | Yes | Student | Get student's placement |
| GET | `/company` | Yes | Company | Get company's placements |
| POST | `/` | Yes | Admin | Create placement record |
| DELETE | `/:id` | Yes | Admin | Delete placement |

#### Notifications (`/api/v1/notifications`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/` | Yes | All | Get user's notifications |
| PUT | `/:id/read` | Yes | All | Mark notification as read |
| PUT | `/read-all` | Yes | All | Mark all as read |

#### Statistics (`/api/v1/stats`)

| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/admin` | Yes | Admin | Dashboard statistics |
| GET | `/student` | Yes | Student | Student dashboard stats |
| GET | `/company` | Yes | Company | Company dashboard stats |

### 4.4 Query Parameters Pattern

All `GET` list endpoints support:

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | Number | 1 | Page number |
| `limit` | Number | 10 | Items per page (max 100) |
| `search` | String | — | Search term |
| `sortBy` | String | `createdAt` | Field to sort by |
| `sortOrder` | `asc` / `desc` | `desc` | Sort direction |
| `status` | String | — | Filter by status |
| `department` | String | — | Filter by department |
| `minCGPA` | Number | — | Filter by minimum CGPA |

---

## 5. Authentication Flow

### 5.1 Registration Flow

```
User                  Frontend                  Backend                  MongoDB
 │                       │                        │                        │
 │ Fill Register Form    │                        │                        │
 │──────────────────────>│                        │                        │
 │                       │ POST /auth/register    │                        │
 │                       │ { name, email,         │                        │
 │                       │   password, role,      │                        │
 │                       │   ...profileData }     │                        │
 │                       │───────────────────────>│                        │
 │                       │                        │ Validate input          │
 │                       │                        │ Hash password (bcrypt)  │
 │                       │                        │ Create User document    │
 │                       │                        │───────────────────────>│
 │                       │                        │ Create Student/Company  │
 │                       │                        │───────────────────────>│
 │                       │                        │ Generate JWT            │
 │                       │  { token, user }       │                        │
 │                       │<───────────────────────│                        │
 │  Store token          │                        │                        │
 │  in localStorage     │                        │                        │
 │  Redirect to          │                        │                        │
 │  role dashboard      │                        │                        │
 │<─────────────────────│                        │                        │
```

### 5.2 Login Flow

```
User                  Frontend                  Backend                  MongoDB
 │                       │                        │                        │
 │ Enter credentials     │                        │                        │
 │──────────────────────>│                        │                        │
 │                       │ POST /auth/login       │                        │
 │                       │ { email, password }     │                        │
 │                       │───────────────────────>│                        │
 │                       │                        │ Find user by email     │
 │                       │                        │ (include password)     │
 │                       │                        │───────────────────────>│
 │                       │                        │ Compare password       │
 │                       │                        │ Generate JWT           │
 │                       │  { token, user }       │                        │
 │                       │<───────────────────────│                        │
 │  Store token          │                        │                        │
 │  in localStorage     │                        │                        │
 │  Redirect to          │                        │                        │
 │  dashboard           │                        │                        │
 │<─────────────────────│                        │                        │
```

### 5.3 JWT Token Structure

#### Access Token (short-lived)

```javascript
// Payload — signed with ACCESS_TOKEN_SECRET
{
  id: "user_object_id",
  role: "student",
  type: "access",
  iat: 1687200000,  // Issued at
  exp: 1687200900   // Expires (15 minutes)
}
```

#### Refresh Token (long-lived, opaque)

```javascript
// Payload — signed with REFRESH_TOKEN_SECRET
{
  id: "user_object_id",
  jti: "unique_token_identifier",  // JWT ID — stored in DB for revocation
  type: "refresh",
  iat: 1687200000,  // Issued at
  exp: 1687804800   // Expires (7 days)
}

// Refresh token is also stored in the RefreshToken collection in MongoDB
// for server-side revocation capability (logout, admin force-logout).
```

### 5.4 Role-Based Middleware Chain

```javascript
// Route example
router.post('/jobs', authenticate, authorize('admin', 'company'), validate(createJobRules), jobController.createJob);

// Middleware order:
// 1. authenticate — verify JWT, attach req.user
// 2. authorize — check req.user.role against allowed roles
// 3. validate — run express-validator rules
// 4. controller — execute business logic
```

### 5.5 Refresh Token Strategy

#### Overview

The system uses a **dual-token strategy**:

| Token | Lifetime | Stored In | Purpose |
|-------|----------|-----------|---------|
| **Access Token** | 15 minutes | Memory / localStorage | Authenticates API requests |
| **Refresh Token** | 7 days | localStorage + MongoDB | Obtains new access tokens |

#### Why Two Tokens?

- **Short-lived access tokens** limit the damage if a token is stolen (15 min window)
- **Refresh tokens stored in DB** allow server-side revocation (logout, account disable)
- **Silent refresh** in the Axios interceptor provides seamless UX — users never see a re-login prompt unless the refresh token also expires

#### Login Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "John", "email": "john@...", "role": "student" },
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG..."
  }
}
```

#### Refresh Flow

```
Browser                                     Backend
  │                                            │
  │  Access token expires (401)                │
  │<───────────────────────────────────────────│
  │                                            │
  │  POST /api/v1/auth/refresh                 │
  │  { refreshToken: "eyJhbG..." }              │
  │───────────────────────────────────────────>│
  │                                            │
  │  Validate refresh token JWT signature      │
  │  Check token exists in DB & not revoked    │
  │  Delete old refresh token from DB          │
  │  Generate new access + refresh tokens      │
  │  Store new refresh token in DB             │
  │                                            │
  │  { accessToken, refreshToken }             │
  │<───────────────────────────────────────────│
  │                                            │
  │  Retry original request with new token     │
```

#### Token Rotation (Rotation of refresh tokens)

Each time a refresh token is used, the server:
1. Validates the old refresh token
2. Revokes it (marks `isRevoked: true` in DB)
3. Issues a **new** refresh token (stored in DB)

This prevents **refresh token replay attacks** — if a stolen refresh token is used, the legitimate user's next attempt will fail (the old token is already revoked).

#### Frontend: Silent Refresh via Axios Interceptor

```javascript
// In the Axios response interceptor (see Section 2.2 for full code):
// 1. On a 401 response that is NOT from /auth/refresh or /auth/login
// 2. Queue the failed request
// 3. Call POST /auth/refresh with the stored refresh token
// 4. Store new tokens in localStorage
// 5. Retry all queued requests with the new access token
// 6. If refresh also fails → clear tokens → redirect to /login
```

#### Logout Flow

```
POST /api/v1/auth/logout
Body: { refreshToken: "..." }

Server:
  1. Mark the refresh token as revoked in DB
  2. Client clears both tokens from localStorage
  3. Redirect to login
```

#### Environment Variables

```bash
ACCESS_TOKEN_SECRET=<random-64-char-string>
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=<random-64-char-string>
REFRESH_TOKEN_EXPIRES_IN=7d
```

#### Expiry Grace Period & Notification Strategy

To prevent abrupt session termination, the system implements a **grace period** with **proactive user notifications**. This gives users ample warning before they are signed out.

##### Grace Period Configuration

| Token | Lifetime | Grace Period | Warning Trigger | Action |
|-------|----------|-------------|-----------------|--------|
| **Access Token** | 15 minutes | 5 minutes before expiry | N/A (auto-refreshed silently) | Axios interceptor refreshes before expiry |
| **Refresh Token** | 7 days | 24 hours before expiry | 1 day remaining | Toast notification + UI banner |

##### Proactive Frontend Monitoring

The frontend monitors refresh token expiry in the background and surfaces warnings before the token expires:

```javascript
// hooks/useRefreshTokenMonitor.js
import { useEffect, useState } from 'react';

const REFRESH_WARNING_BEFORE_MS = 24 * 60 * 60 * 1000; // 24 hours

const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch {
    return null;
  }
};

export function useRefreshTokenMonitor() {
  const [expiryStatus, setExpiryStatus] = useState({
    daysRemaining: null,
    isExpiringSoon: false,
  });

  useEffect(() => {
    const checkExpiry = () => {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        setExpiryStatus({ daysRemaining: 0, isExpiringSoon: true });
        return;
      }

      const payload = parseJwt(refreshToken);
      if (!payload || !payload.exp) {
        setExpiryStatus({ daysRemaining: 0, isExpiringSoon: true });
        return;
      }

      const timeUntilExpiry = payload.exp * 1000 - Date.now();
      const daysRemaining = Math.max(0, Math.floor(timeUntilExpiry / (1000 * 60 * 60 * 24)));

      setExpiryStatus({
        daysRemaining,
        isExpiringSoon: timeUntilExpiry < REFRESH_WARNING_BEFORE_MS,
      });
    };

    checkExpiry();
    const interval = setInterval(checkExpiry, 60 * 60 * 1000); // Check every hour
    return () => clearInterval(interval);
  }, []);

  return expiryStatus;
}
```

This hook is mounted in `AuthProvider` so the warning state is available app-wide. The `AuthContext` exposes `expiryStatus` to any component that needs it.

##### UI Notification Behavior

| Scenario | User Experience |
|----------|----------------|
| **Refresh token expiring within 24h** | Persistent info banner in the navbar: *"Your session will expire in X hours. Please save your work."* |
| **Refresh token expired** | Silent logout → redirect to `/login` with toast: *"Session expired. Please log in again."* |
| **Access token expires (normal)** | Silent refresh via interceptor — no user-visible change |
| **Access token refresh fails (network)** | Single toast: *"Connection lost. Retrying..."* → automatic retry |
| **Access token refresh fails (revoked)** | Redirect to `/login` with toast: *"Session expired. Please log in again."* |

##### Server-Side Expiry Validation

The `/auth/refresh` endpoint validates expiry at two levels:

1. **JWT signature verification** — Rejects tampered/expired JWTs immediately
2. **Database check** — Confirms the refresh token document exists and is not revoked

```javascript
// services/authService.js — refresh token validation
const validateRefreshToken = async (token) => {
  try {
    // Level 1: Verify JWT signature and expiry
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

    // Level 2: Check DB for existence and revocation
    const storedToken = await RefreshToken.findOne({
      jti: decoded.jti,
      isRevoked: false,
    });

    if (!storedToken) {
      throw new ApiError(401, 'Refresh token has been revoked or does not exist');
    }

    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Refresh token expired. Please log in again.');
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Invalid refresh token');
  }
};
```

##### Idle Session Timeout Hook (useIdleTimer)

The `useIdleTimer` hook tracks user activity across the application and triggers a logout after a configurable period of inactivity. It detects user interaction by listening to common DOM events and exposes the idle state for UI feedback.

###### Hook Implementation

```javascript
// hooks/useIdleTimer.js
import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const DEFAULT_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const ACTIVITY_EVENTS = [
  'mousedown', 'mousemove', 'keydown',
  'scroll', 'touchstart', 'click',
];

export function useIdleTimer({
  timeout = DEFAULT_IDLE_TIMEOUT_MS,
  onIdle,
  enabled = true,
} = {}) {
  const [isIdle, setIsIdle] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const idleTimerRef = useRef(null);
  const warningTimerRef = useRef(null);
  const [showWarning, setShowWarning] = useState(false);

  // Reset idle timer on user activity
  const handleActivity = useCallback(() => {
    const now = Date.now();
    setLastActivity(now);
    if (isIdle) {
      setIsIdle(false);
      setShowWarning(false);
    }
  }, [isIdle]);

  useEffect(() => {
    if (!enabled) return;

    // Attach activity listeners
    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    // Show warning 60 seconds before timeout
    const startTimers = () => {
      warningTimerRef.current = setTimeout(() => {
        setShowWarning(true);
      }, timeout - 60 * 1000);

      idleTimerRef.current = setTimeout(() => {
        setIsIdle(true);
        if (onIdle) onIdle();
      }, timeout);
    };

    startTimers();

    return () => {
      ACTIVITY_EVENTS.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      clearTimeout(warningTimerRef.current);
      clearTimeout(idleTimerRef.current);
    };
  }, [enabled, handleActivity, onIdle, timeout]);

  // Reset timers when activity is detected
  useEffect(() => {
    if (!enabled) return;

    const resetTimers = () => {
      clearTimeout(warningTimerRef.current);
      clearTimeout(idleTimerRef.current);

      warningTimerRef.current = setTimeout(() => {
        setShowWarning(true);
      }, timeout - 60 * 1000);

      idleTimerRef.current = setTimeout(() => {
        setIsIdle(true);
        if (onIdle) onIdle();
      }, timeout);
    };

    resetTimers();
  }, [lastActivity, enabled, onIdle, timeout]);

  return {
    isIdle,
    showWarning,
    lastActivity,
    resetTimer: () => handleActivity(),
  };
}
```

###### Integration with AuthProvider

The hook is integrated into `AuthProvider` where it triggers a logout action when the user goes idle:

```javascript
// context/AuthProvider.jsx
import { useIdleTimer } from '../hooks/useIdleTimer';
import { authService } from '../services/authService';

function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const handleIdleLogout = useCallback(async () => {
    // Attempt to revoke the refresh token server-side
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        await authService.logout({ refreshToken });
      } catch {
        // Swallow error — user is being logged out anyway
      }
    }

    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    // Toast is shown by the UI layer listening to auth state changes
  }, [dispatch]);

  const idleTimer = useIdleTimer({
    timeout: 30 * 60 * 1000, // 30 minutes
    onIdle: handleIdleLogout,
    enabled: state.isAuthenticated,
  });

  // Provide idle status through context for UI banner component
  const value = {
    ...state,
    idleWarning: idleTimer.showWarning,
    isIdle: idleTimer.isIdle,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
```

###### UI Behavior

| Stage | Timing | User Experience |
|-------|--------|----------------|
| **Warning** | 60 seconds before timeout | Dismissible toast: *"Your session will expire due to inactivity."* → "Stay Signed In" button resets the timer |
| **Idle logout** | 30 minutes of inactivity | Silent logout → redirect to `/login` with toast: *"You were logged out due to inactivity."* |
| **User returns before timeout** | Any activity detected | Warning dismissed automatically, timers reset |

###### Absolute Session Timeout

Beyond the idle timer, the system enforces an **absolute session timeout** based on the refresh token's lifetime:

| Policy | Duration | Enforced By | Behavior |
|--------|----------|-------------|----------|
| **Absolute session timeout** | 7 days from login | Refresh token `exp` claim (JWT validation) | Next refresh attempt returns 401 from server → redirect to `/login` with toast: *"Session expired. Please log in again."* |

This layered strategy ensures users always have clear, timely warnings before their session expires — no unexpected logouts.

###### Event Coverage

The hook listens to the following DOM events to detect user activity:

| Event | Interaction Type |
|-------|-----------------|
| `mousedown` | Mouse click (any button) |
| `mousemove` | Mouse movement |
| `keydown` | Keyboard input |
| `scroll` | Page scrolling |
| `touchstart` | Touchscreen interaction |
| `click` | Full click event |

All events are registered with `{ passive: true }` to avoid impacting scroll performance.

---

## 6. Component Tree

### 6.1 Complete Component Hierarchy

```
App
├── AuthProvider (Context)
│   └── NotificationProvider (Context)
│       └── Router
│           │
│           ├── PublicRoute
│           │   ├── LandingPage
│           │   ├── LoginPage
│           │   └── RegisterPage
│           │
│           ├── AdminRoute (ProtectedRoute + RoleGuard)
│           │   └── AdminLayout
│           │       ├── Sidebar (AdminMenu)
│           │       ├── Navbar (UserMenu, NotificationsBell)
│           │       ├── DashboardPage
│           │       │   ├── StatCard (x4-6)
│           │       │   └── ChartSection
│           │       │       ├── BarChart
│           │       │       └── PieChart
│           │       ├── StudentManagementPage
│           │       │   ├── SearchBar
│           │       │   ├── FilterDropdown
│           │       │   ├── DataTable
│           │       │   │   └── TableRow
│           │       │   ├── Pagination
│           │       │   └── StudentModal (create/edit)
│           │       ├── CompanyManagementPage
│           │       │   ├── SearchBar
│           │       │   ├── DataTable
│           │       │   ├── Pagination
│           │       │   └── CompanyModal
│           │       ├── JobManagementPage
│           │       │   ├── SearchBar + Filters
│           │       │   ├── DataTable
│           │       │   ├── Pagination
│           │       │   └── JobModal
│           │       ├── ApplicationManagementPage
│           │       │   ├── FilterTabs (by status)
│           │       │   ├── DataTable
│           │       │   └── Pagination
│           │       ├── PlacementManagementPage
│           │       │   ├── DataTable
│           │       │   ├── Pagination
│           │       │   └── PlacementModal
│           │       ├── ReportsPage
│           │       │   ├── ReportFilters
│           │       │   ├── ChartSection
│           │       │   └── ExportButton
│           │       └── UserManagementPage
│           │           ├── DataTable
│           │           ├── Pagination
│           │           └── UserActionModal
│           │
│           ├── StudentRoute (ProtectedRoute + RoleGuard)
│           │   └── StudentLayout
│           │       ├── Sidebar (StudentMenu)
│           │       ├── Navbar
│           │       ├── StudentDashboardPage
│           │       │   ├── StatCard (x3-4)
│           │       │   └── RecentJobsSection
│           │       ├── CompaniesPage
│           │       │   ├── CompanyCard (xN)
│           │       │   └── Pagination
│           │       ├── JobListingsPage
│           │       │   ├── SearchBar
│           │       │   ├── FilterPanel
│           │       │   │   ├── DepartmentFilter
│           │       │   │   ├── CGPASlider
│           │       │   │   └── LocationFilter
│           │       │   ├── JobCard (xN)
│           │       │   └── Pagination
│           │       ├── JobDetailPage
│           │       │   ├── JobInfo
│           │       │   ├── EligibilityBadge
│           │       │   └── ApplyButton
│           │       ├── MyApplicationsPage
│           │       │   ├── FilterTabs
│           │       │   ├── ApplicationCard (xN)
│           │       │   └── ApplicationTimeline (per card)
│           │       └── StudentProfilePage
│           │           ├── ProfileInfo (editable)
│           │           ├── ResumeUpload
│           │           ├── ProfilePhotoUpload
│           │           └── SkillsEditor
│           │
│           ├── CompanyRoute (ProtectedRoute + RoleGuard)
│           │   └── CompanyLayout
│           │       ├── Sidebar (CompanyMenu)
│           │       ├── Navbar
│           │       ├── CompanyDashboardPage
│           │       │   ├── StatCard (x3-4)
│           │       │   └── RecentActivityList
│           │       ├── MyJobsPage
│           │       │   ├── CreateJobButton
│           │       │   ├── DataTable/JobCard
│           │       │   ├── Pagination
│           │       │   └── JobFormModal
│           │       ├── ApplicantsPage
│           │       │   ├── JobSelector
│           │       │   ├── ApplicantCard (xN)
│           │       │   │   └── ActionButtons (Shortlist/Select/Reject)
│           │       │   └── Pagination
│           │       ├── CompanyProfilePage
│           │       │   ├── ProfileForm
│           │       │   └── LogoUpload
│           │       └── ReportsPage
│           │           ├── StatsSummary
│           │           └── PlacementTable
│           │
│           └── NotFoundPage (404)
```

### 6.2 Reusable UI Components

| Component | Props | Description |
|-----------|-------|-------------|
| `Button` | `variant`, `size`, `loading`, `disabled`, `onClick` | Primary, secondary, danger variants |
| `Input` | `label`, `name`, `type`, `error`, `register` (RHF) | Form input with validation |
| `Select` | `label`, `name`, `options`, `error`, `register` | Form select |
| `Modal` | `isOpen`, `onClose`, `title`, `size`, `children` | Modal dialog |
| `ConfirmDialog` | `isOpen`, `title`, `message`, `onConfirm`, `onCancel` | Confirmation modal |
| `DataTable` | `columns`, `data`, `loading`, `onSort` | Sortable data table |
| `Pagination` | `page`, `totalPages`, `onPageChange` | Page navigation |
| `SearchBar` | `value`, `onChange`, `placeholder` | Search input |
| `FilterDropdown` | `label`, `options`, `value`, `onChange` | Filter select |
| `StatCard` | `title`, `value`, `icon`, `color`, `trend` | Dashboard stat card |
| `Spinner` | `size`, `color` | Loading spinner |
| `Toast` | `message`, `type`, `duration` | Toast notification |
| `Badge` | `text`, `variant` | Status badge (Applied, Shortlisted, etc.) |
| `FileUpload` | `accept`, `maxSize`, `onUpload`, `currentFile` | File upload with preview |
| `EmptyState` | `icon`, `title`, `description`, `action` | Empty data placeholder |

---

## 7. Routing Design

### 7.1 Route Definitions

```javascript
// src/routes/AppRoutes.jsx

// Public Routes
<Route path="/" element={<LandingPage />} />
<Route path="/login" element={<LoginPage />} />
<Route path="/register" element={<RegisterPage />} />

// Admin Routes (Protected + admin-only)
<Route path="/admin" element={<AdminLayout />}>
  <Route index element={<DashboardPage />} />
  <Route path="students" element={<StudentManagementPage />} />
  <Route path="companies" element={<CompanyManagementPage />} />
  <Route path="jobs" element={<JobManagementPage />} />
  <Route path="applications" element={<ApplicationManagementPage />} />
  <Route path="placements" element={<PlacementManagementPage />} />
  <Route path="reports" element={<ReportsPage />} />
  <Route path="users" element={<UserManagementPage />} />
</Route>

// Student Routes (Protected + student-only)
<Route path="/student" element={<StudentLayout />}>
  <Route index element={<StudentDashboardPage />} />
  <Route path="companies" element={<CompaniesPage />} />
  <Route path="jobs" element={<JobListingsPage />} />
  <Route path="jobs/:id" element={<JobDetailPage />} />
  <Route path="applications" element={<MyApplicationsPage />} />
  <Route path="profile" element={<StudentProfilePage />} />
</Route>

// Company Routes (Protected + company-only)
<Route path="/company" element={<CompanyLayout />}>
  <Route index element={<CompanyDashboardPage />} />
  <Route path="my-jobs" element={<MyJobsPage />} />
  <Route path="my-jobs/:id/applicants" element={<ApplicantsPage />} />
  <Route path="profile" element={<CompanyProfilePage />} />
  <Route path="reports" element={<CompanyReportsPage />} />
</Route>

// 404
<Route path="*" element={<NotFoundPage />} />
```

### 7.2 ProtectedRoute Component

```javascript
// Checks: authenticated? → correct role? → render children or redirect
<ProtectedRoute allowedRoles={['admin', 'student']}>
  <Outlet />
</ProtectedRoute>
```

### 7.3 Navigation Guards

| Guard | Redirect To | Condition |
|-------|------------|-----------|
| Not authenticated | `/login` | No valid JWT |
| Wrong role | `/login` (with message) | JWT valid but role mismatch |
| Deactivated account | `/login` | `isActive === false` |
| Already logged in | Role dashboard | Trying to access `/login` |

---

## 8. Data Flow

### 8.1 Apply for a Job (Student → Frontend → Backend)

```
Student clicks "Apply" on JobDetailPage
         │
         ▼
  JobDetailPage calls:
  useApplyJob(jobId) hook
         │
         ▼
  POST /api/v1/applications { jobId }
         │
         ▼
  Backend: authenticate → authorize('student') → validate
         │
         ▼
  ApplicationService.apply(studentId, jobId):
    ├── Check job exists & status === 'Open'
    ├── Check lastDate not passed
    ├── Check student eligibility (CGPA, department)
    ├── Check no duplicate application
    ├── Create Application document
    ├── Create Notification for company
    └── Return application
         │
         ▼
  Response → update UI (show "Applied" badge)
```

### 8.2 Update Application Status (Company → Frontend → Backend)

```
Company clicks "Shortlist" on an applicant
         │
         ▼
  PUT /api/v1/applications/:id/status { status: 'Shortlisted' }
         │
         ▼
  Backend: authenticate → authorize('company', 'admin') → validate
         │
         ▼
  ApplicationService.updateStatus(id, status):
    ├── Check application exists
    ├── Update status
    ├── If status === 'Placed':
    │     Create Placement record
    │     Update Job status to 'Filled'
    ├── Create Notification for student
    └── Return updated application
         │
         ▼
  Response → update UI → student sees new status
```

---

## 9. File Upload Strategy

### 9.1 Upload Configuration

- **Library:** `multer` (Node.js middleware for `multipart/form-data`)
- **Storage:** Local disk (`server/uploads/`)
- **Allowed Types:**
  - Resume: `application/pdf`
  - Images (profile photo, logo): `image/jpeg`, `image/png`, `image/webp`
- **Max Sizes:**
  - Resume: 5 MB
  - Images: 2 MB
- **Naming Convention:** `{type}-{userId}-{timestamp}.{ext}`

### 9.2 Upload API Pattern

```javascript
// Frontend: FormData
const formData = new FormData();
formData.append('resume', fileInput.files[0]);
await api.put(`/students/${id}/resume`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
```

```javascript
// Backend: Multer middleware
const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `resume-${req.user.id}-${Date.now()}${ext}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'), false);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});
```

---

## 10. Error Handling Strategy

### 10.1 Global Error Handler (Backend)

```javascript
// middleware/error.js
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value for ${field}`;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : undefined,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
```

### 10.2 Custom Error Class

```javascript
// utils/ApiError.js
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, errors) {
    return new ApiError(400, message, errors);
  }
  static unauthorized(message = 'Not authorized') {
    return new ApiError(401, message);
  }
  static forbidden(message = 'Access denied') {
    return new ApiError(403, message);
  }
  static notFound(message = 'Resource not found') {
    return new ApiError(404, message);
  }
  static conflict(message) {
    return new ApiError(409, message);
  }
  static internal(message = 'Internal server error') {
    return new ApiError(500, message);
  }
}
```

### 10.3 Async Handler Wrapper

```javascript
// utils/asyncHandler.js
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

### 10.4 Frontend Error Handling

```javascript
// services/api.js — in response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    const errors = error.response?.data?.errors || [];

    // Show toast notification
    toast.error(message);

    return Promise.reject({ message, errors, status: error.response?.status });
  }
);
```

---

## Appendix: Design Decisions

| Decision | Option Chosen | Rationale |
|----------|--------------|-----------|
| State Management | Context API + useReducer | Sufficient complexity; no Redux overhead |
| CSS Framework | Tailwind CSS | Utility-first, rapid development, small bundle |
| Form Library | React Hook Form | Performant (uncontrolled), less re-renders |
| File Storage | Local disk | No budget for cloud storage in v1 |
| Pagination | Offset-based (page/limit) | Simpler than cursor-based for this scope |
| Auth | JWT with refresh token rotation | Access token: 15min; Refresh token: 7d, DB-stored for revocation |
| API Versioning | URL prefix (`/api/v1`) | Simple, explicit |
| Validation | Client + Server | Defense in depth; better UX with client validation |
| Error Response | Unified JSON envelope | Predictable error handling on frontend |

---

*End of Design Document*

*Next: [Tasks Document](./tasks.md)*
