# 🚀 Quick Setup - Step by Step

## ✅ What's Already Done

1. ✅ Backend `.env` file created with secure JWT secret
2. ✅ Backend dependencies installed
3. ✅ Frontend dependencies installed
4. ✅ Setup scripts created

## 📋 Next Steps

### Step 1: Setup Database

**Option A: Using PowerShell Script (Recommended)**
```powershell
.\setup-database.ps1
```

**Option B: Manual Setup**
```powershell
# Create database
psql -U postgres -c "CREATE DATABASE university_dms;"

# Run schema
psql -U postgres -d university_dms -f database\schema.sql

# Run seed data
psql -U postgres -d university_dms -f database\seed.sql
```

**Note:** You'll be prompted for your PostgreSQL password. Default is usually `postgres` or the password you set during PostgreSQL installation.

### Step 2: Update Database Password in .env

If your PostgreSQL password is NOT `postgres`, update it in `backend\.env`:

```env
DB_PASSWORD=your_actual_postgres_password
```

### Step 3: Start Servers

**Option A: Using PowerShell Script (Recommended)**
```powershell
.\start-servers.ps1
```

**Option B: Manual Start**

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### Step 4: Access Application

1. Open browser: **http://localhost:5173**
2. Login with:
   - **Email:** `admin@university.edu.my`
   - **Password:** `Admin@123`

## 🎯 Verify Everything Works

### Backend Should Show:
```
✅ Database connected successfully
✅ Storage directories initialized
🚀 Server running on http://localhost:5000
```

### Frontend Should Show:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

## 🐛 Troubleshooting

### Database Connection Error
- Check PostgreSQL is running: `Get-Service postgresql*`
- Verify password in `backend\.env` matches your PostgreSQL password
- Try: `psql -U postgres -l` to test connection

### Port Already in Use
- Backend (5000): Change `PORT` in `backend\.env`
- Frontend (5173): Vite will auto-use next available port

### Module Not Found
- Run `npm install` again in the respective folder

## 📝 Current Configuration

Your `.env` file is configured with:
- **Database:** `university_dms` on `localhost:5432`
- **User:** `postgres`
- **Password:** `postgres` (update if different!)
- **JWT Secret:** ✅ Generated and secure
- **Backend Port:** `5000`
- **Frontend Port:** `5173`

## 🎉 Ready to Go!

Once database is set up and servers are running, you're all set!
