# VARA Events & Notifications - API Testing Guide

## 🎯 Quick Status Check

**Servers Running:**
- ✅ Backend: http://localhost:5003
- ✅ Frontend: http://localhost:5173
- ✅ Supabase: Connected
- ✅ Database Schema: Verified

---

## 📋 Database Tables for Events & Notifications

### 1. Events Table
```sql
events (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  description text,
  date date NOT NULL,
  time time NOT NULL,
  location text NOT NULL,
  registration_link text,
  status varchar DEFAULT 'draft' ('draft', 'published'),
  max_participants integer,
  category text,
  banner_image text,
  type varchar DEFAULT 'upcoming' ('upcoming', 'past'),
  created_by uuid,
  created_at timestamp,
  updated_at timestamp
)
```

### 2. Notifications Table
```sql
notifications (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id),
  title varchar NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info' ('info', 'success', 'warning', 'error'),
  is_read boolean DEFAULT false,
  link varchar,
  created_at timestamp
)
```

### 3. Announcements Table
```sql
announcements (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  content text NOT NULL,
  date date NOT NULL,
  priority varchar DEFAULT 'medium' ('high', 'medium', 'low'),
  message text,
  type varchar,
  status varchar DEFAULT 'draft' ('draft', 'published'),
  expiry_date date,
  created_by uuid,
  created_at timestamp,
  updated_at timestamp
)
```

---

## 🧪 API Testing Examples (PowerShell)

### Events API Tests

#### 1. Get All Published Events (Public - No Auth)
```powershell
# Get all published events
Invoke-RestMethod -Uri "http://localhost:5003/api/events" -Method Get | ConvertTo-Json -Depth 3

# Expected Response:
{
  "success": true,
  "data": [...],
  "count": 0
}
```

#### 2. Create Event (Admin - Requires Auth Token)
```powershell
# First, you need to login and get a token
$loginResponse = Invoke-RestMethod -Uri "http://localhost:5003/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body '{"email":"admin@vara.com","password":"your_password"}'

$token = $loginResponse.data.token

# Create a new event
$eventData = @{
  title = "VARA Tech Meetup 2026"
  description = "Monthly technology discussion and networking"
  date = "2026-03-15"
  time = "18:00:00"
  location = "Dubai Internet City, Building 3"
  registration_link = "https://forms.google.com/vara-meetup"
  status = "published"
  category = "Technology"
  max_participants = 50
  type = "upcoming"
  banner_image = "https://example.com/banner.jpg"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5003/api/admin/events" `
  -Method Post `
  -ContentType "application/json" `
  -Headers @{Authorization = "Bearer $token"} `
  -Body $eventData | ConvertTo-Json -Depth 3
```

#### 3. Get All Events (Admin - Including Drafts)
```powershell
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/events" `
  -Method Get `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json -Depth 3
```

#### 4. Update Event Status to Published
```powershell
$eventId = "your-event-id-here"
$updateData = @{
  status = "published"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5003/api/admin/events/$eventId" `
  -Method Put `
  -ContentType "application/json" `
  -Headers @{Authorization = "Bearer $token"} `
  -Body $updateData | ConvertTo-Json -Depth 3
```

#### 5. Delete Event
```powershell
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/events/$eventId" `
  -Method Delete `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json
```

---

### Announcements API Tests

#### 1. Get Published Announcements (Public)
```powershell
Invoke-RestMethod -Uri "http://localhost:5003/api/public/announcements" `
  -Method Get | ConvertTo-Json -Depth 3
```

#### 2. Create Announcement (Admin)
```powershell
$announcementData = @{
  title = "System Maintenance Notice"
  message = "Scheduled maintenance on March 20, 2026 from 2:00 AM to 4:00 AM"
  priority = "high"
  type = "alert"
  status = "published"
  expiry_date = "2026-03-20"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5003/api/admin/announcements" `
  -Method Post `
  -ContentType "application/json" `
  -Headers @{Authorization = "Bearer $token"} `
  -Body $announcementData | ConvertTo-Json -Depth 3
```

#### 3. Get All Announcements (Admin View)
```powershell
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/announcements-admin" `
  -Method Get `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json -Depth 3
```

---

### Notifications API Tests

#### 1. Get User Notifications
```powershell
# Get all notifications
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/notifications" `
  -Method Get `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json -Depth 3

# Get only unread notifications
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/notifications?unreadOnly=true" `
  -Method Get `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json -Depth 3
```

#### 2. Mark Notification as Read
```powershell
$notificationId = "your-notification-id"
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/notifications/$notificationId/read" `
  -Method Patch `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json
```

#### 3. Mark All Notifications as Read
```powershell
Invoke-RestMethod -Uri "http://localhost:5003/api/admin/notifications/read-all" `
  -Method Post `
  -Headers @{Authorization = "Bearer $token"} | ConvertTo-Json
```

---

## 🔧 cURL Examples (Alternative)

### Create Event (Linux/Mac)
```bash
curl -X POST http://localhost:5003/api/admin/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "VARA Tech Meetup",
    "description": "Monthly technology discussion",
    "date": "2026-03-15",
    "time": "18:00:00",
    "location": "Dubai Internet City",
    "status": "published",
    "category": "Technology"
  }'
```

### Get Published Events
```bash
curl http://localhost:5003/api/events
```

---

## 📊 Frontend Integration Examples

### Using Axios in React Components

```typescript
// In your React component
import { eventsAPI } from '@/utils/api';

// Get published events
const fetchEvents = async () => {
  try {
    const response = await eventsAPI.getAll();
    console.log(response.data);
  } catch (error) {
    console.error('Failed to fetch events:', error);
  }
};

// Create event (admin)
const createEvent = async (eventData) => {
  try {
    const response = await eventsAPI.create(eventData);
    console.log('Event created:', response.data);
  } catch (error) {
    console.error('Failed to create event:', error);
  }
};
```

---

## 🎨 Sample Event Data

### Minimal Event
```json
{
  "title": "Quick Meeting",
  "date": "2026-03-01",
  "time": "18:00:00",
  "location": "Dubai",
  "status": "draft"
}
```

### Complete Event
```json
{
  "title": "VARA Annual Technology Summit 2026",
  "description": "Join us for the biggest tech event of the year featuring keynote speakers, workshops, and networking opportunities.",
  "date": "2026-04-15",
  "time": "09:00:00",
  "location": "Dubai World Trade Centre, Hall 1",
  "registration_link": "https://vara-events.com/summit-2026",
  "status": "published",
  "category": "Technology",
  "max_participants": 500,
  "type": "upcoming",
  "banner_image": "https://storage.example.com/banners/summit-2026.jpg"
}
```

### Sample Announcement
```json
{
  "title": "New Feature Release",
  "message": "We're excited to announce new features in VARA platform including enhanced event management and real-time notifications.",
  "priority": "medium",
  "type": "news",
  "status": "published",
  "expiry_date": "2026-03-31"
}
```

---

## ✅ Schema Verification Checklist

- ✅ **events** table - Fully aligned with backend code
- ✅ **notifications** table - Fully aligned with backend code
- ✅ **announcements** table - Fully aligned with backend code
- ✅ **users** table - Required for authentication
- ✅ All foreign key relationships properly defined
- ✅ Row Level Security (RLS) can be configured as needed

---

## 🚀 Next Steps

1. **Test the APIs** using the PowerShell examples above
2. **Create test data** in your Supabase database
3. **Build frontend UI** for event management
4. **Implement real-time notifications** using Supabase Realtime
5. **Add file upload** for event banner images

---

## 📱 Frontend Development Tips

### Recommended Components to Build:

1. **EventsList.tsx** - Display all events
2. **EventCard.tsx** - Single event display card
3. **EventForm.tsx** - Create/Edit event form
4. **NotificationBell.tsx** - Notification dropdown
5. **AnnouncementBanner.tsx** - Display important announcements

### State Management with Zustand:

```typescript
// Create eventStore.ts
import { create } from 'zustand';

interface EventState {
  events: Event[];
  fetchEvents: () => Promise<void>;
  createEvent: (event: Event) => Promise<void>;
}

export const useEventStore = create<EventState>((set) => ({
  events: [],
  fetchEvents: async () => {
    const response = await eventsAPI.getAll();
    set({ events: response.data.data });
  },
  createEvent: async (event) => {
    await eventsAPI.create(event);
  }
}));
```

---

## 🔐 Important Security Notes

1. **Authentication Required** for all admin endpoints
2. **Public endpoints** only return published content
3. **Service role** bypasses RLS in backend
4. Keep **SUPABASE_SERVICE_KEY** secure (never expose to frontend)
5. Use **SUPABASE_ANON_KEY** for frontend Supabase client

---

## 📞 Support & Documentation

- Backend API: http://localhost:5003/api
- Health Check: http://localhost:5003/health
- Frontend: http://localhost:5173
- Supabase Dashboard: https://app.supabase.com/project/nxyjkvbrbpgpctjkxnoi

Happy coding! 🎉
