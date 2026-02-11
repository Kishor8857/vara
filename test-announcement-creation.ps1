# Test script for announcement creation
Write-Host "🧪 Testing Announcement Creation..." -ForegroundColor Cyan

# Test data
$announcementData = @{
    title = "Test Announcement"
    message = "This is a test announcement to verify the functionality"
    priority = "medium"
    type = "alert"
    status = "draft"
    expiry_date = "2026-02-28"
    date = (Get-Date -Format "yyyy-MM-dd")
    content = "This is a test announcement to verify the functionality"
} | ConvertTo-Json

Write-Host "📝 Announcement Data:" -ForegroundColor Yellow
Write-Host $announcementData

# Get auth token (you'll need to replace this with an actual admin token)
$token = Read-Host "Enter your admin auth token"

if ([string]::IsNullOrWhiteSpace($token)) {
    Write-Host "❌ No token provided. Please login first and copy the token." -ForegroundColor Red
    exit 1
}

# API endpoint
$apiUrl = "http://localhost:5003/api/admin/announcements"

Write-Host "`n🚀 Sending POST request to: $apiUrl" -ForegroundColor Cyan

try {
    $headers = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $token"
    }
    
    $response = Invoke-RestMethod -Uri $apiUrl -Method Post -Headers $headers -Body $announcementData
    
    Write-Host "✅ Announcement created successfully!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 5
    
    # Now fetch all announcements to verify
    Write-Host "`n📥 Fetching all announcements..." -ForegroundColor Cyan
    $fetchUrl = "http://localhost:5003/api/admin/announcements-admin"
    $allAnnouncements = Invoke-RestMethod -Uri $fetchUrl -Method Get -Headers $headers
    
    Write-Host "✅ Total announcements: $($allAnnouncements.data.Count)" -ForegroundColor Green
    $allAnnouncements.data | Select-Object id, title, status, priority, type, created_at | Format-Table
    
} catch {
    Write-Host "❌ Error creating announcement:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    if ($_.ErrorDetails) {
        Write-Host $_.ErrorDetails.Message -ForegroundColor Red
    }
}
