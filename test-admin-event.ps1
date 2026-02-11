# Test Admin Event Creation
Write-Host "`n=== Testing Admin Event Creation ===" -ForegroundColor Cyan
Write-Host ""

# First, you need to login to get a JWT token
Write-Host "Step 1: Login as Admin" -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray
Write-Host "Go to: http://localhost:5173/login" -ForegroundColor White
Write-Host "Login with your admin credentials" -ForegroundColor White
Write-Host ""

Write-Host "Step 2: Open Admin Dashboard" -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray
Write-Host "Navigate to: http://localhost:5173/admin-dashboard" -ForegroundColor White
Write-Host ""

Write-Host "Step 3: Create Test Event" -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray
Write-Host "1. Click on 'Events' tab" -ForegroundColor White
Write-Host "2. Click 'Create New Event' button" -ForegroundColor White
Write-Host "3. Fill in the form:" -ForegroundColor White
Write-Host "   - Title: 'Test Conference 2026'" -ForegroundColor Gray
Write-Host "   - Description: 'This is a test event to verify database integration'" -ForegroundColor Gray
Write-Host "   - Date: 2026-03-15" -ForegroundColor Gray
Write-Host "   - Time: 10:00" -ForegroundColor Gray
Write-Host "   - Location: 'Dubai, UAE'" -ForegroundColor Gray
Write-Host "   - Category: Conference" -ForegroundColor Gray
Write-Host "   - Max Participants: 100" -ForegroundColor Gray
Write-Host "   - Registration Link: https://example.com/register" -ForegroundColor Gray
Write-Host "4. Click 'Create Event'" -ForegroundColor White
Write-Host ""

Write-Host "Step 4: What to Expect" -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray
Write-Host "SUCCESS: Green toast notification 'Event created successfully!'" -ForegroundColor Green
Write-Host "         Event appears in the events list" -ForegroundColor Green
Write-Host "         Event is saved to Supabase database" -ForegroundColor Green
Write-Host ""
Write-Host "FAILURE: Red toast notification with error message" -ForegroundColor Red
Write-Host "         Check browser console (F12) for details" -ForegroundColor Red
Write-Host ""

Write-Host "Step 5: Verify in Supabase" -ForegroundColor Yellow
Write-Host "---------------------------------------" -ForegroundColor DarkGray
Write-Host "1. Go to: https://app.supabase.com/project/nxyjkvbrbpgpctjkxnoi/editor" -ForegroundColor White
Write-Host "2. Click on 'events' table" -ForegroundColor White
Write-Host "3. You should see your test event with status='draft'" -ForegroundColor White
Write-Host ""

Write-Host "=== Ready to Test! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Backend Status:" -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5003/health" -Method Get -ErrorAction Stop
    Write-Host "  Backend is running on port 5003" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Backend is not running!" -ForegroundColor Red
    Write-Host "  Start it with: cd Backend; npm run dev" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Frontend Status:" -ForegroundColor Cyan
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:5173" -Method Head -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  Frontend is running on port 5173" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Frontend is not running!" -ForegroundColor Red
    Write-Host "  Start it with: cd Frontend; npm run dev" -ForegroundColor Yellow
}

Write-Host ""
