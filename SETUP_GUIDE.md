# University Document Management Portal - Setup Guide

## 🎉 Complete System Overview

Your University Document Management Portal has been fully built! This guide will help you get it running.

## 📋 Prerequisites

Before you begin, ensure you have installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 15+ ([Download](https://www.postgresql.org/download/))
- **npm** or **yarn** (comes with Node.js)

## 🗄️ Step 1: Database Setup

### 1.1 Create Database

```bash
# Using PostgreSQL command line
createdb university_dms

# Or using SQL
psql -U postgres
CREATE DATABASE university_dms;
\q
```

### 1.2 Run Database Schema

```bash
# Navigate to database folder
cd database

# Run schema
psql -U postgres -d university_dms -f schema.sql

# Run seed data (creates demo users)
psql -U postgres -d university_dms -f seed.sql
```

## 🔧 Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Configure Environment

```bash
# Copy environment example
cp env.example .env

# Edit .env file with your settings
notepad .env  # On Windows
# nano .env   # On macOS/Linux
```

**Important environment variables to update:**

```env
# ============================================================================
# DATABASE (PostgreSQL)
# ============================================================================
DB_HOST=localhost
DB_PORT=5432
DB_NAME=university_dms
DB_USER=postgres
DB_PASSWORD=your_database_password

# ============================================================================
# JWT AUTHENTICATION
# ============================================================================
# Generate a strong secret key: openssl rand -base64 64
JWT_SECRET=your_very_long_and_secure_secret_key_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# ============================================================================
# SERVER
# ============================================================================
PORT=5000
NODE_ENV=development

# ============================================================================
# FILE STORAGE
# ============================================================================
STORAGE_PATH=./storage
MAX_FILE_SIZE=52428800

# ============================================================================
# CORS
# ============================================================================
CORS_ORIGIN=http://localhost:5173

# ============================================================================
# LOGGING
# ============================================================================
LOG_LEVEL=debug

# ============================================================================
# FRONTEND URL (for password reset links, etc.)
# ============================================================================
FRONTEND_URL=http://localhost:5173
```

**Quick Setup Tips:**
- Replace `your_database_password` with your actual PostgreSQL password
- Generate a secure JWT secret: `openssl rand -base64 64` (run in terminal)
- `MAX_FILE_SIZE` is in bytes (52428800 = 50MB)

### 2.3 Start Backend Server

```bash
npm run dev
```

You should see:

```
✅ Database connected successfully
✅ Storage directories initialized
🚀 Server running on http://localhost:5000
```

## 🎨 Step 3: Frontend Setup

### 3.1 Install Dependencies

Open a **NEW terminal** window:

```bash
cd frontend
npm install
```

### 3.2 Start Frontend Development Server

```bash
npm run dev
```

You should see:

```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

## 🚀 Step 4: Access the Application

1. Open your browser
2. Navigate to: **http://localhost:5173**
3. You'll see the login page

## 👥 Demo Accounts

Use these pre-configured accounts to test different roles:

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Super Admin | admin@university.edu.my | Admin@123 | Full access to all modules |
| DMS Admin | dms.admin@university.edu.my | Demo@123 | DMS module only |
| QP Admin | qp.admin@university.edu.my | Demo@123 | QP Workflow module |
| ISO Admin | iso.admin@university.edu.my | Demo@123 | ISO Documents module |
| Coordinator | coordinator@university.edu.my | Demo@123 | QP review (coordinator) |
| Deputy Dean | deputy.dean@university.edu.my | Demo@123 | QP review (dean) |
| Lecturer | lecturer@university.edu.my | Demo@123 | QP submissions |
| DMS User | staff@university.edu.my | Demo@123 | DMS file storage |
| ISO User | qa.officer@university.edu.my | Demo@123 | ISO view access |

## 🧪 Testing the Modules

### Portal Module
1. Login with any account
2. View dashboard with accessible modules
3. Navigate to Profile to update user information

### DMS Module
1. Login as `staff@university.edu.my`
2. Navigate to DMS from dashboard
3. Try:
   - Creating folders
   - Uploading files
   - Downloading files
   - Moving files to trash

### QP Workflow Module
1. **As Lecturer** (lecturer@university.edu.my):
   - Create new submission
   - Upload question paper
   - Submit for review

2. **As Coordinator** (coordinator@university.edu.my):
   - View coordinator queue
   - Approve/reject submissions

3. **As Deputy Dean** (deputy.dean@university.edu.my):
   - View dean queue
   - Endorse/reject submissions

### ISO Module
1. Login as `iso.admin@university.edu.my`
2. Navigate to ISO Documents
3. Try:
   - Creating document sets
   - Creating documents
   - Uploading document versions
   - Viewing version history

## 📁 Project Structure

```
dms_package/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── modules/        # Feature modules
│   │   │   ├── auth/       # Authentication
│   │   │   ├── users/      # User management
│   │   │   ├── dms/        # DMS APIs
│   │   │   ├── qp/         # QP Workflow APIs
│   │   │   └── iso/        # ISO APIs
│   │   ├── middleware/     # Express middleware
│   │   ├── utils/          # Helper functions
│   │   ├── config/         # Configuration
│   │   └── types/          # TypeScript types
│   └── package.json
│
├── frontend/               # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/         # Page components
│   │   │   ├── auth/      # Login page
│   │   │   ├── portal/    # Dashboard, Profile, Users
│   │   │   ├── dms/       # DMS module
│   │   │   ├── qp/        # QP module
│   │   │   └── iso/       # ISO module
│   │   ├── components/    # Shared components
│   │   ├── services/      # API services
│   │   ├── store/         # State management (Zustand)
│   │   ├── hooks/         # Custom React hooks
│   │   └── types/         # TypeScript types
│   └── package.json
│
├── database/              # Database files
│   ├── schema.sql        # Database schema
│   └── seed.sql          # Initial data
│
└── README.md             # Project documentation
```

## 🔍 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout
- `POST /auth/refresh` - Refresh token
- `GET /auth/me` - Get current user
- `PUT /auth/change-password` - Change password
- `PUT /auth/profile` - Update profile

### User Management (Super Admin only)
- `GET /users` - List users
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `PUT /users/:id/roles` - Update user roles
- `DELETE /users/:id` - Delete user

### DMS Module
- `GET /dms/files` - List files
- `POST /dms/files/upload` - Upload file
- `GET /dms/files/:id/download` - Download file
- `DELETE /dms/files/:id` - Move to trash
- `GET /dms/folders` - List folders
- `POST /dms/folders` - Create folder

### QP Module
- `GET /qp/submissions` - List submissions
- `POST /qp/submissions` - Create submission
- `POST /qp/submissions/:id/submit` - Submit for review
- `GET /qp/review/coordinator` - Coordinator queue
- `POST /qp/review/coordinator/:id` - Coordinator review
- `GET /qp/review/dean` - Dean queue
- `POST /qp/review/dean/:id` - Dean review

### ISO Module
- `GET /iso/document-sets` - List document sets
- `POST /iso/document-sets` - Create document set
- `GET /iso/documents` - List documents
- `POST /iso/documents` - Create document
- `POST /iso/documents/:id/versions` - Upload version
- `GET /iso/documents/:id/versions` - List versions

## 🛠️ Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:** Ensure PostgreSQL is running and credentials in `.env` are correct.

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change the PORT in `.env` or kill the process using that port.

### CORS Error in Frontend
```
Access to fetch has been blocked by CORS policy
```
**Solution:** Ensure `CORS_ORIGIN` in backend `.env` matches frontend URL (http://localhost:5173).

### File Upload Issues
**Solution:** Ensure `STORAGE_PATH` directory exists and has write permissions.

## 🚀 Production Deployment

### Backend
1. Build the TypeScript code:
   ```bash
   npm run build
   ```
2. Set `NODE_ENV=production` in `.env`
3. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name "university-dms-api"
   ```

### Frontend
1. Build for production:
   ```bash
   npm run build
   ```
2. Serve the `dist` folder using Nginx, Apache, or a CDN

### Database
1. Use environment variables for sensitive data
2. Enable SSL connections
3. Regular backups
4. Connection pooling

## 📞 Support

If you encounter any issues:

1. Check the console logs (both backend and frontend)
2. Verify all environment variables are set correctly
3. Ensure PostgreSQL is running
4. Check firewall settings if accessing from another machine

## 🎓 Features Implemented

✅ **Authentication & Authorization**
- JWT-based authentication
- Role-based access control
- Token refresh mechanism
- Secure password hashing

✅ **Portal Module**
- User dashboard
- Profile management
- User management (Super Admin)
- Multi-role support

✅ **DMS Module**
- File upload/download
- Folder organization
- File sharing
- Trash/restore functionality

✅ **QP Workflow Module**
- Submission creation
- Multi-stage approval workflow
- Coordinator review
- Deputy Dean endorsement
- Review history tracking

✅ **ISO Documents Module**
- Document set management
- Document versioning
- Access control
- Version history
- Download tracking

✅ **Audit & Security**
- Comprehensive audit logging
- Request validation
- Error handling
- File size limits
- Secure file storage

## 🎉 Congratulations!

Your University Document Management Portal is now up and running! Explore all the modules and features.

---

**Built with:** React 18, TypeScript, Node.js, Express, PostgreSQL, Material-UI
