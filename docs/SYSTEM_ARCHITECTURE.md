# University Document Management Portal - System Architecture

## 1. System Overview

A unified document management portal for universities combining three modules:
- **DMS** - General document storage and sharing
- **QP Workflow** - Academic document submission with approval workflow
- **ISO Documents** - Quality management document control

### 1.1 Key Principles

- **Single Sign-On**: One user account, one login for all modules
- **Module Isolation**: Each module has its own interface, storage, and audit logs
- **Shared Resources**: Users, Departments are shared across modules
- **Role-Based Access**: Different permissions per module
- **Separate Access Groups**: Each module manages its own access groups

---

## 2. System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (React + TypeScript)                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Portal    │  │    DMS      │  │     QP      │  │    ISO      │        │
│  │  Dashboard  │  │   Module    │  │  Workflow   │  │   Module    │        │
│  │   /portal   │  │    /dms     │  │    /qp      │  │    /iso     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────┐       │
│  │                    Shared Components                             │       │
│  │  - Layout, Navigation, Auth Context, API Service                │       │
│  └─────────────────────────────────────────────────────────────────┘       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ REST API (HTTPS)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND (Node.js + Express)                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────┐       │
│  │                    Shared Services                               │       │
│  │  - Authentication (JWT)                                          │       │
│  │  - User Management                                               │       │
│  │  - Department Management                                         │       │
│  │  - Module Access Control                                         │       │
│  └─────────────────────────────────────────────────────────────────┘       │
│                                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                         │
│  │    DMS      │  │     QP      │  │    ISO      │                         │
│  │   Service   │  │   Service   │  │   Service   │                         │
│  │             │  │             │  │             │                         │
│  │ - Files     │  │ - Submit    │  │ - Doc Sets  │                         │
│  │ - Folders   │  │ - Review    │  │ - Versions  │                         │
│  │ - Sharing   │  │ - Approve   │  │ - Groups    │                         │
│  │ - Groups    │  │ - Sessions  │  │ - Download  │                         │
│  │ - Audit     │  │ - Courses   │  │ - Audit     │                         │
│  └─────────────┘  └─────────────┘  └─────────────┘                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                      │
├──────────────────────────┬──────────────────────────────────────────────────┤
│                          │                                                  │
│      PostgreSQL          │              File Storage                        │
│      Database            │                                                  │
│                          │   ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  ┌──────────────────┐   │   │   DMS    │ │    QP    │ │   ISO    │        │
│  │  Shared Tables   │   │   │ Storage  │ │ Storage  │ │ Storage  │        │
│  │  - users         │   │   │          │ │          │ │          │        │
│  │  - departments   │   │   │/storage/ │ │/storage/ │ │/storage/ │        │
│  │  - module_access │   │   │   dms/   │ │   qp/    │ │   iso/   │        │
│  └──────────────────┘   │   └──────────┘ └──────────┘ └──────────┘        │
│                          │                                                  │
│  ┌────────┐ ┌────────┐ ┌────────┐                                          │
│  │  DMS   │ │   QP   │ │  ISO   │                                          │
│  │ Tables │ │ Tables │ │ Tables │                                          │
│  └────────┘ └────────┘ └────────┘                                          │
│                          │                                                  │
└──────────────────────────┴──────────────────────────────────────────────────┘
```

---

## 3. Module Details

### 3.1 Portal Module (Central Hub)

**Purpose**: Entry point, dashboard, user/admin management

**Features**:
- Login / Logout
- Portal Dashboard with module tiles
- User profile management
- Password change
- Super Admin: User management
- Super Admin: Department management
- Super Admin: Module access assignment

**Routes**:
- `/` - Redirect to portal
- `/login` - Login page
- `/portal` - Main dashboard
- `/portal/profile` - User profile
- `/portal/admin/users` - User management (Super Admin)
- `/portal/admin/departments` - Department management (Super Admin)

---

### 3.2 DMS Module (Document Storage)

**Purpose**: General file storage and sharing

**Features**:
- File upload/download
- Folder management (hierarchical)
- File sharing with permissions
- Access groups (DMS-specific)
- Starred/favorite files
- Trash with recovery
- Search and filter
- DMS Audit logs

**Routes**:
- `/dms` - DMS Dashboard / My Files
- `/dms/folder/:id` - Folder view
- `/dms/shared` - Shared with me
- `/dms/starred` - Starred files
- `/dms/trash` - Trash
- `/dms/admin/groups` - DMS Access Groups (DMS Admin)
- `/dms/admin/audit` - DMS Audit Logs (DMS Admin)

---

### 3.3 QP Workflow Module (Academic Documents)

**Purpose**: Academic document submission with approval workflow

**Features**:
- Document submission (QP004, QP005 series)
- Draft save and submit
- Multi-level approval (Lecturer → Coordinator → Deputy Dean)
- Session management
- Course management
- Course-role mapping
- Review queues
- QP Audit logs

**Routes**:
- `/qp` - QP Dashboard
- `/qp/submit` - Submit new document
- `/qp/submissions` - My submissions
- `/qp/submissions/:id` - View submission
- `/qp/review/coordinator` - Coordinator review queue
- `/qp/review/dean` - Deputy Dean review queue
- `/qp/admin/sessions` - Session management (QP Admin)
- `/qp/admin/courses` - Course management (QP Admin)
- `/qp/admin/mappings` - Course-role mappings (QP Admin)
- `/qp/admin/audit` - QP Audit Logs (QP Admin)

---

### 3.4 ISO Module (Quality Documents)

**Purpose**: ISO/Quality management document control

**Features**:
- Document sets (categories)
- Document management within sets
- Version control (major.minor)
- Access groups (ISO-specific)
- Document downloads
- Version history
- ISO Audit logs

**Routes**:
- `/iso` - ISO Dashboard / Document Sets
- `/iso/sets/:id` - Documents in a set
- `/iso/documents/:id` - Document details & versions
- `/iso/my-documents` - Documents I can access
- `/iso/admin/sets` - Document set management (ISO Admin)
- `/iso/admin/documents` - Document management (ISO Admin)
- `/iso/admin/groups` - ISO Access Groups (ISO Admin)
- `/iso/admin/audit` - ISO Audit Logs (ISO Admin)

---

## 4. User Roles & Permissions

### 4.1 Role Hierarchy

```
SUPER_ADMIN
    │
    ├── DMS_ADMIN ──────── DMS Module Full Access
    │       │
    │       └── DMS_USER ─ DMS Module User Access
    │
    ├── QP_ADMIN ───────── QP Module Full Access
    │       │
    │       ├── COORDINATOR ─ Review & Approve
    │       │
    │       ├── DEPUTY_DEAN ─ Endorse & Reject
    │       │
    │       └── LECTURER ──── Submit Documents
    │
    └── ISO_ADMIN ──────── ISO Module Full Access
            │
            └── ISO_USER ─── ISO Module View Access
```

### 4.2 Permission Matrix

| Role | Portal | DMS | QP Workflow | ISO |
|------|--------|-----|-------------|-----|
| SUPER_ADMIN | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| DMS_ADMIN | ✅ Profile | ✅ Full | ❌ | ❌ |
| DMS_USER | ✅ Profile | ✅ Own files | ❌ | ❌ |
| QP_ADMIN | ✅ Profile | ❌ | ✅ Full | ❌ |
| COORDINATOR | ✅ Profile | ❌ | ✅ Review | ❌ |
| DEPUTY_DEAN | ✅ Profile | ❌ | ✅ Endorse | ❌ |
| LECTURER | ✅ Profile | ❌ | ✅ Submit | ❌ |
| ISO_ADMIN | ✅ Profile | ❌ | ❌ | ✅ Full |
| ISO_USER | ✅ Profile | ❌ | ❌ | ✅ View |

### 4.3 Multi-Role Support

Users can have multiple roles. Example:
- Dr. Ahmad: LECTURER + ISO_USER (Can submit QP AND view ISO documents)
- Puan Siti: DMS_USER + LECTURER (Can use DMS AND submit QP)

---

## 5. Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18 + TypeScript + Vite |
| **UI Library** | Material-UI (MUI) or Tailwind CSS |
| **State Management** | Zustand or React Context |
| **API Client** | Axios |
| **Backend** | Node.js + Express.js |
| **Authentication** | JWT (Access + Refresh tokens) |
| **Database** | PostgreSQL 15+ |
| **ORM** | Prisma or TypeORM |
| **File Storage** | Local filesystem (or S3-compatible) |
| **Process Manager** | PM2 |
| **Reverse Proxy** | Nginx |

---

## 6. Security Features

### 6.1 Authentication
- JWT-based authentication
- Access token (15 min) + Refresh token (7 days)
- Secure password hashing (bcrypt)
- Session management

### 6.2 Authorization
- Role-based access control (RBAC)
- Module-level permissions
- Resource-level permissions (groups)
- API middleware validation

### 6.3 Data Protection
- HTTPS/TLS encryption
- Password hashing
- Input validation & sanitization
- SQL injection prevention (parameterized queries)
- XSS prevention
- CORS configuration
- Rate limiting

### 6.4 Audit & Compliance
- Comprehensive audit logging per module
- User action tracking
- IP address logging
- Timestamp tracking

---

## 7. Folder Structure

```
dms_package/
├── frontend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── portal/           # Portal module
│   │   │   │   ├── pages/
│   │   │   │   ├── components/
│   │   │   │   └── services/
│   │   │   ├── dms/              # DMS module
│   │   │   │   ├── pages/
│   │   │   │   ├── components/
│   │   │   │   └── services/
│   │   │   ├── qp/               # QP Workflow module
│   │   │   │   ├── pages/
│   │   │   │   ├── components/
│   │   │   │   └── services/
│   │   │   └── iso/              # ISO module
│   │   │       ├── pages/
│   │   │       ├── components/
│   │   │       └── services/
│   │   ├── shared/               # Shared components
│   │   │   ├── components/
│   │   │   ├── contexts/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/             # Authentication
│   │   │   ├── users/            # User management
│   │   │   ├── departments/      # Department management
│   │   │   ├── dms/              # DMS APIs
│   │   │   ├── qp/               # QP Workflow APIs
│   │   │   └── iso/              # ISO APIs
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── storage/                  # File storage
│   │   ├── dms/
│   │   ├── qp/
│   │   └── iso/
│   ├── package.json
│   └── tsconfig.json
│
├── database/
│   ├── schema.sql                # PostgreSQL schema
│   ├── seed.sql                  # Initial data
│   └── migrations/               # Database migrations
│
├── docs/
│   ├── SYSTEM_ARCHITECTURE.md    # This file
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   └── DEPLOYMENT_GUIDE.md
│
├── docker-compose.yml            # Docker setup (optional)
├── .env.example
└── README.md
```

---

## 8. API Structure

### 8.1 Base URLs

| Module | Base URL |
|--------|----------|
| Auth | `/api/auth` |
| Users | `/api/users` |
| Departments | `/api/departments` |
| DMS | `/api/dms` |
| QP | `/api/qp` |
| ISO | `/api/iso` |

### 8.2 API Endpoints Overview

**Authentication**
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

**Users (Super Admin)**
- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`
- `PUT /api/users/:id/roles`

**DMS Module**
- `GET /api/dms/files`
- `POST /api/dms/files/upload`
- `GET /api/dms/folders`
- `POST /api/dms/folders`
- `GET /api/dms/groups`
- `GET /api/dms/audit`

**QP Module**
- `GET /api/qp/submissions`
- `POST /api/qp/submissions`
- `GET /api/qp/review/coordinator`
- `GET /api/qp/review/dean`
- `GET /api/qp/sessions`
- `GET /api/qp/courses`

**ISO Module**
- `GET /api/iso/document-sets`
- `GET /api/iso/documents`
- `POST /api/iso/documents/:id/versions`
- `GET /api/iso/groups`
- `GET /api/iso/audit`

---

## 9. Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Internet                             │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Nginx (Reverse Proxy)                     │
│                     - SSL Termination                        │
│                     - Static file serving                    │
│                     - API proxy                              │
└─────────────────────────────┬───────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
        ┌──────────┐   ┌──────────┐   ┌──────────┐
        │ Frontend │   │ Backend  │   │ Backend  │
        │  Static  │   │ Instance │   │ Instance │
        │  Files   │   │    1     │   │    2     │
        └──────────┘   └────┬─────┘   └────┬─────┘
                            │              │
                            └──────┬───────┘
                                   │
                                   ▼
                         ┌─────────────────┐
                         │   PostgreSQL    │
                         │    Database     │
                         └─────────────────┘
```

---

## 10. Next Steps

1. ✅ System Architecture (This document)
2. 🔲 Database Schema Design
3. 🔲 API Documentation
4. 🔲 Backend Implementation
5. 🔲 Frontend Implementation
6. 🔲 Testing
7. 🔲 Deployment

---

**Document Version**: 1.0  
**Last Updated**: January 2026  
**Status**: Design Phase
