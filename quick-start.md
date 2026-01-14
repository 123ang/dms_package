# 🚀 Quick Start Guide

## For Windows Users

### Step 1: Install Prerequisites
1. Install PostgreSQL 15+ from https://www.postgresql.org/download/windows/
2. Install Node.js 18+ from https://nodejs.org/

### Step 2: Setup Database
```powershell
# Create database
createdb -U postgres university_dms

# Run schema and seed data
cd database
psql -U postgres -d university_dms -f schema.sql
psql -U postgres -d university_dms -f seed.sql
```

### Step 3: Setup Backend
```powershell
cd backend
npm install
copy env.example .env
# Edit .env with your database password
npm run dev
```

### Step 4: Setup Frontend (NEW TERMINAL)
```powershell
cd frontend
npm install
npm run dev
```

### Step 5: Access Application
Open browser: http://localhost:5173
Login: admin@university.edu.my / Admin@123

---

## For macOS/Linux Users

### Step 1: Install Prerequisites
```bash
# macOS
brew install postgresql@15 node

# Ubuntu/Debian
sudo apt-get install postgresql-15 nodejs npm

# Start PostgreSQL
brew services start postgresql@15  # macOS
sudo service postgresql start      # Linux
```

### Step 2: Setup Database
```bash
# Create database
createdb -U postgres university_dms

# Run schema and seed data
cd database
psql -U postgres -d university_dms -f schema.sql
psql -U postgres -d university_dms -f seed.sql
```

### Step 3: Setup Backend
```bash
cd backend
npm install
cp env.example .env
# Edit .env: nano .env or vim .env
npm run dev
```

### Step 4: Setup Frontend (NEW TERMINAL)
```bash
cd frontend
npm install
npm run dev
```

### Step 5: Access Application
Open browser: http://localhost:5173
Login: admin@university.edu.my / Admin@123

---

## 📝 Important Notes

1. **Database Password**: Update `DB_PASSWORD` in `backend/.env`
2. **JWT Secret**: Generate a secure secret for `JWT_SECRET`
3. **Both servers must run**: Backend (port 5000) and Frontend (port 5173)
4. **Demo accounts**: See SETUP_GUIDE.md for all test accounts

## ✅ Verify Setup

After starting both servers, you should see:

**Backend (Terminal 1):**
```
✅ Database connected successfully
✅ Storage directories initialized
🚀 Server running on http://localhost:5000
```

**Frontend (Terminal 2):**
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

## 🎯 Test Features

1. **Login** as Super Admin
2. **Create a folder** in DMS
3. **Upload a file** to test file storage
4. **Create a QP submission** as Lecturer
5. **Review submission** as Coordinator
6. **Create ISO document** as ISO Admin

## 🆘 Quick Fixes

**Can't connect to database?**
- Check PostgreSQL is running: `pg_isready`
- Verify password in `.env`

**Port 5000 in use?**
- Change PORT in `backend/.env`

**Port 5173 in use?**
- Vite will automatically use next available port

**Module not found errors?**
- Run `npm install` again in the respective folder

---

For detailed documentation, see **SETUP_GUIDE.md**
