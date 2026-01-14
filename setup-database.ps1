# Database Setup Script for University DMS
# Run this script to set up the database

Write-Host "Setting up University DMS Database..." -ForegroundColor Green

# Check if database exists
$dbExists = psql -U postgres -lqt | Select-String -Pattern "university_dms"

if ($dbExists) {
    Write-Host "Database 'university_dms' already exists." -ForegroundColor Yellow
    $response = Read-Host "Do you want to recreate it? (y/n)"
    if ($response -eq "y") {
        Write-Host "Dropping existing database..." -ForegroundColor Yellow
        psql -U postgres -c "DROP DATABASE IF EXISTS university_dms;"
    } else {
        Write-Host "Skipping database creation." -ForegroundColor Yellow
        exit
    }
}

# Create database
Write-Host "Creating database 'university_dms'..." -ForegroundColor Cyan
psql -U postgres -c "CREATE DATABASE university_dms;"

if ($LASTEXITCODE -eq 0) {
    Write-Host "Database created successfully!" -ForegroundColor Green
} else {
    Write-Host "Failed to create database. Please check your PostgreSQL connection." -ForegroundColor Red
    exit 1
}

# Run schema
Write-Host "Running database schema..." -ForegroundColor Cyan
psql -U postgres -d university_dms -f database\schema.sql

if ($LASTEXITCODE -eq 0) {
    Write-Host "Schema loaded successfully!" -ForegroundColor Green
} else {
    Write-Host "Failed to load schema." -ForegroundColor Red
    exit 1
}

# Run seed data
Write-Host "Loading seed data..." -ForegroundColor Cyan
psql -U postgres -d university_dms -f database\seed.sql

if ($LASTEXITCODE -eq 0) {
    Write-Host "Seed data loaded successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Database setup complete!" -ForegroundColor Green
    Write-Host "You can now start the backend server with: npm run dev" -ForegroundColor Cyan
} else {
    Write-Host "Failed to load seed data." -ForegroundColor Red
    exit 1
}
