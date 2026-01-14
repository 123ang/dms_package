# Script to help find the correct PostgreSQL password

Write-Host "Testing PostgreSQL Connection..." -ForegroundColor Cyan
Write-Host ""

# Test with empty password
Write-Host "Testing with empty password..." -ForegroundColor Yellow
$env:DB_PASSWORD = ""
$result = node test-connection.js 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ SUCCESS! Your password is EMPTY (no password)" -ForegroundColor Green
    Write-Host "Update backend\.env: DB_PASSWORD=" -ForegroundColor Cyan
    exit 0
}

# Test with 'postgres'
Write-Host "Testing with 'postgres'..." -ForegroundColor Yellow
$env:DB_PASSWORD = "postgres"
$result = node test-connection.js 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ SUCCESS! Your password is 'postgres'" -ForegroundColor Green
    Write-Host "Your .env file is already correct!" -ForegroundColor Cyan
    exit 0
}

Write-Host ""
Write-Host "❌ Neither empty nor 'postgres' worked." -ForegroundColor Red
Write-Host ""
Write-Host "Please:" -ForegroundColor Yellow
Write-Host "1. Remember your PostgreSQL installation password" -ForegroundColor White
Write-Host "2. Or check if you saved it somewhere" -ForegroundColor White
Write-Host "3. Update backend\.env with: DB_PASSWORD=your_actual_password" -ForegroundColor White
Write-Host ""
Write-Host "To reset PostgreSQL password, see FIX_DATABASE_PASSWORD.md" -ForegroundColor Cyan
