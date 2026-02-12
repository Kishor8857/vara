# Admin Assignment & Filtering Implementation

## Overview
Implemented admin dropdown in registration and role-based filtering for membership approvals and member details.

## Changes Made

### 1. Database Schema
**File:** `Backend/src/database/15_add_assigned_admin.sql`

Added `assigned_admin_id` field to:
- `membership_applications` table - tracks which admin should review the application
- `member_profiles` table - tracks which admin approved the member

### 2. Backend API

#### Admin List Endpoint
**File:** `Backend/src/services/adminService.ts`
- Added `getAllAdmins()` function to fetch all active admins and superadmins

**File:** `Backend/src/routes/publicRoutes.ts`
- Added `GET /api/public/admins` endpoint (public access for registration form)

#### Registration Updates
**File:** `Backend/src/controllers/authController.ts`
- Updated `register()` to accept and store `assignedAdminId`
- Application is linked to the selected admin

#### Pending Users Filtering
**File:** `Backend/src/controllers/authController.ts`
- Updated `getPendingUsers()` to filter by admin role:
  - **Regular Admin**: Only sees applications assigned to them
  - **Super Admin**: Sees all applications
- Filters out users with no applications for regular admins

#### Member Approval
**File:** `Backend/src/controllers/authController.ts`
- Updated `approveUser()` to transfer `assigned_admin_id` to member_profiles

#### Member Listing
**File:** `Backend/src/services/memberService.ts`
- Updated `getAllMembers()` to accept admin filtering parameters
- **Regular Admin**: Only sees members they approved
- **Super Admin**: Sees all members

**File:** `Backend/src/routes/memberRoutes.ts`
- Updated members endpoint to pass admin role and ID for filtering

### 3. Frontend Registration Form

**File:** `Frontend/src/pages/Register.tsx`

#### Interface Updates
- Added `Admin` interface for admin data
- Added `assignedAdminId` field to `FormData` interface

#### State Management
- Added `admins` state to store list of admins
- Added `loadingAdmins` state for loading indicator

#### Data Fetching
- Added `useEffect` to fetch admins on component mount
- Fetches from `/api/public/admins` endpoint

#### UI Changes
- Added admin dropdown in Step 1 (Personal Details)
- Dropdown shows admin name and role (Admin/Super Admin)
- Required field with validation
- Disabled while loading admins

#### Form Validation
- Added validation check for `assignedAdminId` in Step 1

## How It Works

### Registration Flow
1. User opens registration form
2. Admin dropdown loads all active admins
3. User selects an admin from the dropdown (required)
4. Form submission includes `assignedAdminId`
5. Application is stored with assigned admin reference

### Admin Dashboard Flow

#### For Regular Admins
1. Admin logs in
2. Dashboard fetches pending approvals filtered by their ID
3. Only applications assigned to them are visible
4. Member Details shows only members they approved

#### For Super Admins
1. Super admin logs in
2. Dashboard fetches all pending approvals
3. All applications are visible regardless of assignment
4. Member Details shows all approved members

## Database Schema

```sql
-- membership_applications
assigned_admin_id UUID REFERENCES users(id)

-- member_profiles  
assigned_admin_id UUID REFERENCES users(id)
```

## API Endpoints

### Public
- `GET /api/public/admins` - Get all active admins (for registration)

### Authenticated
- `GET /api/auth/pending-users` - Get pending users (filtered by admin role)
- `GET /api/members` - Get members (filtered by admin role)

## Testing Steps

1. **Apply Database Migration**
   ```bash
   # Run the SQL script in Supabase SQL Editor
   Backend/src/database/15_add_assigned_admin.sql
   ```

2. **Test Registration**
   - Open registration form
   - Verify admin dropdown appears in Step 1
   - Select an admin
   - Complete registration
   - Verify `assigned_admin_id` is saved in database

3. **Test Admin View**
   - Login as regular admin
   - Verify only assigned applications appear
   - Approve an application
   - Verify member appears in Member Details
   
4. **Test Super Admin View**
   - Login as super admin
   - Verify all applications appear
   - Verify all members appear in Member Details

## Notes

- The admin dropdown is a required field in registration
- Regular admins can only see/manage applications assigned to them
- Super admins have unrestricted access to all data
- When an admin approves a member, the `assigned_admin_id` is copied from the application to the member profile
