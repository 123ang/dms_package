# 🔧 Fix Database Password Error

## The Problem
```
❌ Database connection failed: error: password authentication failed for user "postgres"
```

Your `.env` file has `DB_PASSWORD=postgres`, but your actual PostgreSQL password is different.

## Solution Options

### Option 1: Update .env with Your Actual Password (Recommended)

1. **Find your PostgreSQL password:**
   - It's the password you set when installing PostgreSQL
   - Or check if you saved it somewhere
   - Default might be empty (no password) or something you set

2. **Update the .env file:**
   - Open `backend\.env`
   - Find the line: `DB_PASSWORD=postgres`
   - Change it to: `DB_PASSWORD=your_actual_password`
   - Save the file

3. **Test the connection:**
   ```powershell
   cd backend
   node test-connection.js
   ```

### Option 2: Reset PostgreSQL Password

If you forgot your password, you can reset it:

**Windows:**
1. Open Services (Win+R, type `services.msc`)
2. Find "postgresql" service
3. Stop the service
4. Edit `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\18\data\`)
5. Change `md5` to `trust` for local connections
6. Start PostgreSQL service
7. Connect: `psql -U postgres`
8. Change password: `ALTER USER postgres PASSWORD 'newpassword';`
9. Change `pg_hba.conf` back to `md5`
10. Restart service

### Option 3: Use Trust Authentication (Development Only)

**⚠️ WARNING: Only for local development!**

1. Edit `pg_hba.conf` (usually in `C:\Program Files\PostgreSQL\18\data\`)
2. Find line: `host    all             all             127.0.0.1/32            scram-sha-256`
3. Change to: `host    all             all             127.0.0.1/32            trust`
4. Restart PostgreSQL service
5. Update `.env`: `DB_PASSWORD=` (empty)

### Option 4: Test Different Common Passwords

Try these common default passwords:
- Empty (no password): `DB_PASSWORD=`
- `postgres`: `DB_PASSWORD=postgres`
- `admin`: `DB_PASSWORD=admin`
- `root`: `DB_PASSWORD=root`

## Quick Test

After updating the password, test the connection:

```powershell
cd backend
node test-connection.js
```

You should see:
```
✅ Database connected successfully!
Current time: 2024-...
```

## After Fixing

Once the password is correct, restart the server:

```powershell
cd backend
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ Storage directories initialized
🚀 Server running on http://localhost:5000
```
