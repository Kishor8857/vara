# 🔧 Supabase RLS Permission Fix

## ⚠️ Issue Detected

Your API requests are failing with:
```
permission denied for table events
permission denied for table announcements
```

This is because Row Level Security (RLS) policies are not properly configured in Supabase.

---

## ✅ Quick Fix (2 Minutes)

### Step 1: Open Supabase SQL Editor

1. Go to: https://app.supabase.com/project/nxyjkvbrbpgpctjkxnoi
2. Click **"SQL Editor"** in the left sidebar
3. Click **"New Query"**

### Step 2: Run the Fix Script

Copy and paste the entire contents of this file:
[Backend/src/database/14_fix_rls_policies.sql](Backend/src/database/14_fix_rls_policies.sql)

### Step 3: Execute

Click **"Run"** or press `Ctrl + Enter`

You should see:
```
Success. No rows returned
```

### Step 4: Verify

Run this test query in the SQL Editor:
```sql
SELECT * FROM events LIMIT 5;
SELECT * FROM announcements LIMIT 5;
SELECT * FROM notifications LIMIT 5;
```

If you see results (or empty set), RLS is fixed! ✅

---

## 🧪 Test Your API Again

Run these PowerShell commands:

```powershell
# Test Events API
Invoke-RestMethod -Uri "http://localhost:5003/api/events" -Method Get | ConvertTo-Json

# Test Announcements API
Invoke-RestMethod -Uri "http://localhost:5003/api/public/announcements" -Method Get | ConvertTo-Json

# Test Health Check
Invoke-RestMethod -Uri "http://localhost:5003/health" -Method Get | ConvertTo-Json
```

Expected Response:
```json
{
  "success": true,
  "data": [],
  "count": 0
}
```

---

## 📚 What the Fix Does

The SQL script:

1. ✅ **Grants service_role full access** to all tables (required for backend API)
2. ✅ **Allows public read access** to published events/announcements
3. ✅ **Sets up user-specific access** for notifications
4. ✅ **Enables authenticated user management** for admin operations
5. ✅ **Maintains security** while allowing proper API access

---

## 🔐 RLS Policy Summary

### Events Table
- ✅ Service role: Full access
- ✅ Public (anon): Read published events only
- ✅ Authenticated users: Full access (for admin operations)

### Announcements Table
- ✅ Service role: Full access
- ✅ Public (anon): Read published announcements only
- ✅ Authenticated users: Full access (for admin operations)

### Notifications Table
- ✅ Service role: Full access
- ✅ Authenticated users: Read/update own notifications only

---

## 🎯 Why This Happened

Supabase enables **Row Level Security (RLS)** by default on tables for security. However, this requires explicit policies to grant access:

- **Without policies**: All access is denied (even to service_role)
- **With policies**: Access is granted based on rules

Your backend uses the **service_role** key which needs explicit permission in RLS policies.

---

## ⚡ Alternative: Disable RLS (Not Recommended for Production)

If you want to temporarily disable RLS for testing:

```sql
-- ⚠️ NOT RECOMMENDED FOR PRODUCTION
ALTER TABLE events DISABLE ROW LEVEL SECURITY;
ALTER TABLE announcements DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
```

But the better approach is to use proper RLS policies (as provided in the fix script).

---

## 📞 Need Help?

If the fix doesn't work:

1. Check that you ran the SQL in the correct Supabase project
2. Verify your backend is using the correct SUPABASE_SERVICE_KEY
3. Check backend logs for any other errors
4. Restart the backend server after applying RLS fixes

---

## ✅ Checklist

- [ ] Run [14_fix_rls_policies.sql](Backend/src/database/14_fix_rls_policies.sql) in Supabase SQL Editor
- [ ] Verify queries work in SQL Editor
- [ ] Test API endpoints
- [ ] Confirm "success": true in API responses
- [ ] Proceed with development! 🚀
