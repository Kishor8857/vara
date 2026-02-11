# Test Job Creation with All Required Fields
# This script tests the job creation with different employment types and experience levels

$baseUrl = "http://localhost:5003/api"
$token = "YOUR_AUTH_TOKEN_HERE" # Replace with actual token

Write-Host "💼 Testing Job Creation with All Required Fields" -ForegroundColor Cyan
Write-Host "=" * 60

# Test 1: Full-time Senior Level job
Write-Host "`n📋 Test 1: Create Full-time Senior Level Software Engineer job" -ForegroundColor Yellow
$body1 = @{
    job_title = "Senior Software Engineer"
    description = "We are looking for a Senior Software Engineer to join our dynamic team. The ideal candidate will have strong experience in React, Node.js, and cloud technologies."
    role = "Software Development"
    application_link = "https://careers.company.com/apply/senior-engineer"
    apply_by_date = "2026-03-15"
    location = "Dubai, UAE"
    employment_type = "Full-time"
    experience_level = "Senior Level"
    salary = "AED 15,000 - 25,000"
    status = "draft"
} | ConvertTo-Json

try {
    $response1 = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body1
    
    Write-Host "✅ SUCCESS: Full-time Senior job created" -ForegroundColor Green
    Write-Host "   ID: $($response1.data.id)"
    Write-Host "   Job Title: $($response1.data.job_title)"
    Write-Host "   Employment Type: $($response1.data.employment_type)"
    Write-Host "   Experience Level: $($response1.data.experience_level)"
    Write-Host "   Status: $($response1.data.status)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Contract Mid Level job
Write-Host "`n📋 Test 2: Create Contract Mid Level Product Manager job" -ForegroundColor Yellow
$body2 = @{
    job_title = "Product Manager"
    description = "Join our product team as a Mid Level Product Manager. You will be responsible for defining product roadmaps and working with cross-functional teams."
    role = "Product Management"
    application_link = "https://careers.company.com/apply/product-manager"
    apply_by_date = "2026-02-28"
    location = "Abu Dhabi, UAE"
    employment_type = "Contract"
    experience_level = "Mid Level"
    status = "published"
} | ConvertTo-Json

try {
    $response2 = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body2
    
    Write-Host "✅ SUCCESS: Contract Mid Level job created" -ForegroundColor Green
    Write-Host "   ID: $($response2.data.id)"
    Write-Host "   Job Title: $($response2.data.job_title)"
    Write-Host "   Employment Type: $($response2.data.employment_type)"
    Write-Host "   Experience Level: $($response2.data.experience_level)"
    Write-Host "   Status: $($response2.data.status)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Internship Entry Level job
Write-Host "`n📋 Test 3: Create Internship Entry Level Marketing job" -ForegroundColor Yellow
$body3 = @{
    job_title = "Marketing Intern"
    description = "Looking for a motivated Entry Level marketing intern to join our marketing team. Great opportunity to learn digital marketing, social media management, and campaign planning."
    role = "Marketing"
    application_link = "https://careers.company.com/apply/marketing-intern"
    apply_by_date = "2026-04-01"
    location = "Sharjah, UAE"
    employment_type = "Internship"
    experience_level = "Entry Level"
    salary = "AED 2,000 - 3,000"
} | ConvertTo-Json

try {
    $response3 = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body3
    
    Write-Host "✅ SUCCESS: Internship Entry Level job created" -ForegroundColor Green
    Write-Host "   ID: $($response3.data.id)"
    Write-Host "   Job Title: $($response3.data.job_title)"
    Write-Host "   Employment Type: $($response3.data.employment_type)"
    Write-Host "   Experience Level: $($response3.data.experience_level)"
    Write-Host "   Status: $($response3.data.status)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Part-time Expert Level job
Write-Host "`n📋 Test 4: Create Part-time Expert Level Consultant job" -ForegroundColor Yellow
$body4 = @{
    job_title = "Technical Consultant"
    description = "We need an Expert Level technical consultant for part-time engagement. Must have deep expertise in cloud architecture and enterprise solutions."
    role = "Consulting"
    application_link = "https://careers.company.com/apply/tech-consultant"
    apply_by_date = "2026-03-30"
    location = "Dubai, UAE"
    employment_type = "Part-time"
    experience_level = "Expert Level"
    salary = "AED 8,000 - 12,000"
} | ConvertTo-Json

try {
    $response4 = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body4
    
    Write-Host "✅ SUCCESS: Part-time Expert Level job created" -ForegroundColor Green
    Write-Host "   ID: $($response4.data.id)"
    Write-Host "   Job Title: $($response4.data.job_title)"
    Write-Host "   Employment Type: $($response4.data.employment_type)"
    Write-Host "   Experience Level: $($response4.data.experience_level)"
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Invalid employment type (should fail)
Write-Host "`n📋 Test 5: Invalid employment type - should FAIL" -ForegroundColor Yellow
$body5 = @{
    job_title = "Invalid Test Job"
    description = "Testing with invalid employment type"
    role = "Testing"
    application_link = "https://test.com"
    apply_by_date = "2026-03-15"
    location = "UAE"
    employment_type = "Freelance"  # Invalid - should only be Full-time/Part-time/Contract/Internship
    experience_level = "Mid Level"
} | ConvertTo-Json

try {
    $response5 = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body5
    
    Write-Host "⚠️  UNEXPECTED: This should have failed!" -ForegroundColor Yellow
} catch {
    Write-Host "✅ EXPECTED FAILURE: Invalid employment type rejected" -ForegroundColor Green
    Write-Host "   Error: $($_.Exception.Message)"
}

# Test 6: Invalid experience level (should fail)
Write-Host "`n📋 Test 6: Invalid experience level - should FAIL" -ForegroundColor Yellow
$body6 = @{
    job_title = "Invalid Test Job"
    description = "Testing with invalid experience level"
    role = "Testing"
    application_link = "https://test.com"
    apply_by_date = "2026-03-15"
    location = "UAE"
    employment_type = "Full-time"
    experience_level = "Graduate Level"  # Invalid - should only be Entry/Mid/Senior/Expert Level
} | ConvertTo-Json

try {
    $response6 = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -Body $body6
    
    Write-Host "⚠️  UNEXPECTED: This should have failed!" -ForegroundColor Yellow
} catch {
    Write-Host "✅ EXPECTED FAILURE: Invalid experience level rejected" -ForegroundColor Green
    Write-Host "   Error: $($_.Exception.Message)"
}

# Test 7: Fetch all jobs
Write-Host "`n📋 Test 7: Fetch all created jobs" -ForegroundColor Yellow
try {
    $jobsResponse = Invoke-RestMethod -Uri "$baseUrl/admin/jobs" `
        -Method GET `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
    
    Write-Host "✅ SUCCESS: Fetched all jobs" -ForegroundColor Green
    Write-Host "   Total Jobs: $($jobsResponse.count)"
    
    if ($jobsResponse.data) {
        foreach ($job in $jobsResponse.data) {
            Write-Host "   - $($job.job_title) ($($job.employment_type), $($job.experience_level)) - $($job.status)" -ForegroundColor White
        }
    }
} catch {
    Write-Host "❌ FAILED to fetch jobs: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + ("=" * 60)
Write-Host "✅ Job Creation Testing completed!" -ForegroundColor Cyan
Write-Host "`nValid combinations:" -ForegroundColor Green
Write-Host "  Employment Type: Full-time, Part-time, Contract, Internship"
Write-Host "  Experience Level: Entry Level, Mid Level, Senior Level, Expert Level"
Write-Host "  Status: draft, published"