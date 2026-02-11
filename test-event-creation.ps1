# Test Event Creation Flow

Write-Host "`n=== VARA Event Creation Test ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Backend Health
Write-Host "1. Checking Backend Health..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5003/health" -Method Get
    Write-Host "   ✅ Backend is running" -ForegroundColor Green
    Write-Host "   Status: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend is not running!" -ForegroundColor Red
    Write-Host "   Please start the backend server first" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 2: Test Public Events Endpoint
Write-Host "2. Testing Public Events API..." -ForegroundColor Yellow
try {
    $events = Invoke-RestMethod -Uri "http://localhost:5003/api/events" -Method Get
    Write-Host "   ✅ Public events endpoint working" -ForegroundColor Green
    Write-Host "   Events found: $($events.count)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Public events API failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "   ⚠️  You need to fix RLS permissions!" -ForegroundColor Yellow
    Write-Host "   Run this SQL in Supabase SQL Editor:" -ForegroundColor Yellow
    Write-Host "   Backend/src/database/14_fix_rls_policies.sql" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "   See: RLS-FIX-GUIDE.md for details" -ForegroundColor Cyan
}

Write-Host ""

# Step 3: Test Frontend
Write-Host "3. Checking Frontend..." -ForegroundColor Yellow
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:5173" -Method Head -TimeoutSec 2
    Write-Host "   ✅ Frontend is running" -ForegroundColor Green
    Write-Host "   URL: http://localhost:5173/admin-dashboard" -ForegroundColor Cyan
} catch {
    Write-Host "   ❌ Frontend is not running!" -ForegroundColor Red
    Write-Host "   Please start the frontend server" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "To create an event:" -ForegroundColor White
Write-Host "  1. Go to: http://localhost:5173/admin-dashboard" -ForegroundColor White
Write-Host "  2. Navigate to Events tab" -ForegroundColor White
Write-Host "  3. Click 'Create New Event'" -ForegroundColor White
Write-Host "  4. Fill in the form and submit" -ForegroundColor White
Write-Host ""
Write-Host "Your event will be saved to Supabase!" -ForegroundColor Green
Write-Host ""
