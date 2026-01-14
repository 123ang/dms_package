# University Document Management Portal

A unified document management portal for universities combining three modules:
- **DMS** - General document storage and sharing
- **QP Workflow** - Academic document submission with approval workflow  
- **ISO Documents** - Quality management document control

## 🎯 Key Features

### Single Sign-On
- One user account, one login for all modules
- Role-based access to different modules
- Multi-role support (e.g., Lecturer + ISO User)

### Three Modules, One Portal

| Module | Purpose | Key Features |
|--------|---------|--------------|
| **DMS** | File Storage | Upload, folders, sharing, trash |
| **QP Workflow** | Academic Docs | Submission, approval workflow |
| **ISO** | Quality Docs | Document sets, versioning, access control |

### Module Isolation
- Separate storage per module
- Separate audit logs per module
- Separate access groups per module
- Shared users and departments

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Portal Dashboard                      │
│              (Login, Profile, Admin Panel)              │
├─────────────┬─────────────┬─────────────────────────────┤
│    /dms     │     /qp     │           /iso              │
│   Storage   │  Workflow   │        Documents            │
└─────────────┴─────────────┴─────────────────────────────┘
                            │
                    PostgreSQL Database
```

---

## 🔐 User Roles

| Role | Portal | DMS | QP | ISO |
|------|--------|-----|----|----|
| SUPER_ADMIN | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| DMS_ADMIN | Profile | ✅ Full | ❌ | ❌ |
| QP_ADMIN | Profile | ❌ | ✅ Full | ❌ |
| ISO_ADMIN | Profile | ❌ | ❌ | ✅ Full |
| COORDINATOR | Profile | ❌ | Review | ❌ |
| DEPUTY_DEAN | Profile | ❌ | Endorse | ❌ |
| LECTURER | Profile | ❌ | Submit | ❌ |
| DMS_USER | Profile | Own files | ❌ | ❌ |
| ISO_USER | Profile | ❌ | ❌ | View |

---

## 💻 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript + Vite |
| UI | Material-UI (MUI) |
| Backend | Node.js + Express.js |
| Database | PostgreSQL 15+ |
| Auth | JWT (Access + Refresh tokens) |
| File Storage | Local filesystem |

---

## 📁 Project Structure

```
dms_package/
├── frontend/           # React frontend
│   ├── src/
│   │   ├── modules/
│   │   │   ├── portal/     # Portal module
│   │   │   ├── dms/        # DMS module
│   │   │   ├── qp/         # QP Workflow module
│   │   │   └── iso/        # ISO module
│   │   └── shared/         # Shared components
│   └── ...
│
├── backend/            # Node.js backend
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/       # Authentication
│   │   │   ├── users/      # User management
│   │   │   ├── dms/        # DMS APIs
│   │   │   ├── qp/         # QP APIs
│   │   │   └── iso/        # ISO APIs
│   │   └── ...
│   └── storage/        # File storage
│       ├── dms/
│       ├── qp/
│       └── iso/
│
├── database/
│   ├── schema.sql      # Database schema
│   └── seed.sql        # Initial data
│
└── docs/               # Documentation
    ├── SYSTEM_ARCHITECTURE.md
    ├── FEATURES.md
    └── ...
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### 1. Database Setup

```bash
# Create database
createdb university_dms

# Run schema
psql -d university_dms -f database/schema.sql

# Run seed data
psql -d university_dms -f database/seed.sql
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Access

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@university.edu.my | Admin@123 |
| DMS Admin | dms.admin@university.edu.my | Demo@123 |
| QP Admin | qp.admin@university.edu.my | Demo@123 |
| ISO Admin | iso.admin@university.edu.my | Demo@123 |
| Coordinator | coordinator@university.edu.my | Demo@123 |
| Deputy Dean | deputy.dean@university.edu.my | Demo@123 |
| Lecturer | lecturer@university.edu.my | Demo@123 |
| Staff | staff@university.edu.my | Demo@123 |
| QA Officer | qa.officer@university.edu.my | Demo@123 |

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Current user

### Users (Super Admin)
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `PUT /api/users/:id/roles` - Update roles

### DMS Module
- `GET /api/dms/files` - List files
- `POST /api/dms/files/upload` - Upload file
- `GET /api/dms/folders` - List folders
- `POST /api/dms/folders` - Create folder
- `GET /api/dms/shares` - List shares

### QP Workflow Module
- `GET /api/qp/submissions` - List submissions
- `POST /api/qp/submissions` - Create submission
- `GET /api/qp/review/coordinator` - Coordinator queue
- `GET /api/qp/review/dean` - Dean queue

### ISO Module
- `GET /api/iso/document-sets` - List document sets
- `GET /api/iso/documents` - List documents
- `POST /api/iso/documents/:id/versions` - Upload version

---

## 🔧 Configuration

### Backend Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=university_dms
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_secret_key
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Server
PORT=5000
NODE_ENV=development

# Storage
STORAGE_PATH=./storage

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

## 📚 Documentation

- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Features List](docs/FEATURES.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)

---

## 📈 Development Status

| Phase | Status |
|-------|--------|
| System Design | ✅ Complete |
| Database Schema | ✅ Complete |
| Feature List | ✅ Complete |
| Backend Development | 🔲 Pending |
| Frontend Development | 🔲 Pending |
| Testing | 🔲 Pending |
| Deployment | 🔲 Pending |

---

## 📄 License

This project is for university use.

---

**Built with React, Node.js, Express, PostgreSQL**
