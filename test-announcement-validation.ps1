# Test Announcement Creation with Priority and Type Validation
# This script tests the announcement creation with different priority and type values

$baseUrl = "http://localhost:5003/api"
$token = "YOUR_AUTH_TOKEN_HERE" # Replace with actual token

Write-Host "🧪 Testing Announcement Creation with Priority and Type" -ForegroundColor Cyan
Write-Host "=" * 60

# Test 1: Valid announcement with all fields
Write-Host "`n📋 Test 1: Create announcement with HIGH priority and ALERT type" -ForegroundColor Yellow
$body1 = @{
    title = "Emergency Maintenance"
    message = "Server maintenance scheduled for tonight"
    priority = "high"
    type = "alert"
    status = "draft"
} | ConvertTo-Json

try {
    $response1 = Invoke-RestMethod -Uri "$baseUrl/admin/announcements" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body1
    
    Write-Host "✅ SUCCESS: High priority alert created" -ForegroundColor Green
    Write-Host "   ID: $($response1.data.id)"
    Write-Host "   Priority: $($response1.data.priority)"
    Write-Host "   Type: $($response1.data.type)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Medium priority with News type
Write-Host "`n📋 Test 2: Create announcement with MEDIUM priority and NEWS type" -ForegroundColor Yellow
$body2 = @{
    title = "New Feature Launch"
    message = "We're excited to announce our new feature!"
    priority = "medium"
    type = "news"
} | ConvertTo-Json

try {
    $response2 = Invoke-RestMethod -Uri "$baseUrl/admin/announcements" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body2
    
    Write-Host "✅ SUCCESS: Medium priority news created" -ForegroundColor Green
    Write-Host "   ID: $($response2.data.id)"
    Write-Host "   Priority: $($response2.data.priority)"
    Write-Host "   Type: $($response2.data.type)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Low priority with Update type
Write-Host "`n📋 Test 3: Create announcement with LOW priority and UPDATE type" -ForegroundColor Yellow
$body3 = @{
    title = "Minor Update"
    message = "Small improvements to the system"
    priority = "low"
    type = "update"
    expiry_date = "2026-03-15"
} | ConvertTo-Json

try {
    $response3 = Invoke-RestMethod -Uri "$baseUrl/admin/announcements" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body3
    
    Write-Host "✅ SUCCESS: Low priority update created" -ForegroundColor Green
    Write-Host "   ID: $($response3.data.id)"
    Write-Host "   Priority: $($response3.data.priority)"
    Write-Host "   Type: $($response3.data.type)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: General type (default)
Write-Host "`n📋 Test 4: Create announcement with GENERAL type" -ForegroundColor Yellow
$body4 = @{
    title = "General Announcement"
    message = "This is a general announcement for all members"
    priority = "medium"
    type = "general"
} | ConvertTo-Json

try {
    $response4 = Invoke-RestMethod -Uri "$baseUrl/admin/announcements" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body4
    
    Write-Host "✅ SUCCESS: General announcement created" -ForegroundColor Green
    Write-Host "   ID: $($response4.data.id)"
    Write-Host "   Priority: $($response4.data.priority)"
    Write-Host "   Type: $($response4.data.type)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Invalid priority (should fail)
Write-Host "`n📋 Test 5: Invalid priority - should FAIL with validation error" -ForegroundColor Yellow
$body5 = @{
    title = "Invalid Test"
    message = "Testing with invalid priority"
    priority = "urgent"  # Invalid - should only be high/medium/low
    type = "news"
} | ConvertTo-Json

try {
    $response5 = Invoke-RestMethod -Uri "$baseUrl/admin/announcements" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body5
    
    Write-Host "⚠️  UNEXPECTED: This should have failed!" -ForegroundColor Yellow
} catch {
    Write-Host "✅ EXPECTED FAILURE: Invalid priority rejected" -ForegroundColor Green
    Write-Host "   Error: $($_.Exception.Message)"
}

# Test 6: Invalid type (should fail)
Write-Host "`n📋 Test 6: Invalid type - should FAIL with validation error" -ForegroundColor Yellow
$body6 = @{
    title = "Invalid Test"
    message = "Testing with invalid type"
    priority = "medium"
    type = "announcement"  # Invalid - should only be general/news/alert/update
} | ConvertTo-Json

try {
    $response6 = Invoke-RestMethod -Uri "$baseUrl/admin/announcements" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body6
    
    Write-Host "⚠️  UNEXPECTED: This should have failed!" -ForegroundColor Yellow
} catch {
    Write-Host "✅ EXPECTED FAILURE: Invalid type rejected" -ForegroundColor Green
    Write-Host "   Error: $($_.Exception.Message)"
}

Write-Host "`n" + ("=" * 60)
Write-Host "✅ Testing completed!" -ForegroundColor Cyan
Write-Host "`nValid combinations:" -ForegroundColor Green
Write-Host "  Priority: low, medium, high"
Write-Host "  Type: general, news, alert, update"
