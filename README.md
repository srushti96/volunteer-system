# VolunteerHub — Full Stack Volunteer Registration System

A production-structured volunteer coordination platform built with React, Node.js + Express, and a swappable in-memory / MongoDB data layer.

## Architecture

```
volunteer-system/
├── client/                          # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── Avatar.jsx        # Name-based avatar with consistent colour
│   │   │       ├── Icon.jsx          # Inline SVG icon set
│   │   │       ├── ProtectedRoute.jsx # Auth + role guard
│   │   │       ├── Sidebar.jsx       # Role-aware navigation
│   │   │       ├── SkillsInput.jsx   # Multi-select with custom entry
│   │   │       └── StatusBadge.jsx   # Coloured status indicator
│   │   ├── context/
│   │   │   ├── AuthContext.js        # JWT auth state + refresh
│   │   │   └── ToastContext.js       # Global notification system
│   │   ├── hooks/
│   │   │   └── useFetch.js           # Generic data-fetching hook
│   │   ├── pages/
│   │   │   ├── HomePage.jsx          # Public landing page
│   │   │   ├── LoginPage.jsx         # Auth with demo buttons
│   │   │   ├── RegisterPage.jsx      # 2-step registration form
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx    # Stats + recent registrations
│   │   │   │   ├── AdminVolunteers.jsx   # Search, filter, approve, CSV export
│   │   │   │   └── AdminActivities.jsx   # Activity log + create modal
│   │   │   └── volunteer/
│   │   │       ├── VolunteerDashboard.jsx  # Personal stats + activity preview
│   │   │       ├── VolunteerProfile.jsx    # View + edit profile
│   │   │       └── VolunteerActivities.jsx # Full activity history
│   │   ├── services/
│   │   │   └── api.js               # Axios instance + all API calls
│   │   ├── utils/
│   │   │   └── helpers.js           # formatDate, CSV export, avatar utils
│   │   ├── App.jsx                  # Router + layout wiring
│   │   ├── index.js                 # React entry point
│   │   └── index.css                # Global design tokens + utility classes
│   ├── .env
│   └── package.json
│
└── server/                          # Node.js + Express backend
    ├── config/
    │   ├── db.js                    # In-memory store (seeded, swap-ready)
    │   └── mongoose.js              # MongoDB connection (optional upgrade)
    ├── controllers/
    │   ├── authController.js        # register, login, getMe
    │   ├── volunteerController.js   # getProfile, updateProfile, getActivities
    │   ├── adminController.js       # stats, CRUD, status management
    │   └── activityController.js   # getAll, create
    ├── middleware/
    │   └── auth.js                  # JWT verify, requireAdmin, requireVolunteer
    ├── models/                      # Mongoose schemas (swap in when using MongoDB)
    │   ├── User.js
    │   └── Activity.js
    ├── routes/
    │   ├── auth.js
    │   ├── volunteers.js
    │   ├── admin.js
    │   └── activities.js
    ├── index.js                     # Express app entry
    ├── .env
    └── package.json
```

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Clone and install

```bash
git clone <repo-url>
cd volunteer-system

# Install all dependencies at once
npm run install:all
```

### 2. Configure environment

**server/.env** (already included, edit for production):
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development

# Optional - add this to switch from in-memory to MongoDB
# MONGODB_URI=mongodb://localhost:27017/volunteerhub
```

**client/.env**:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Run in development

```bash
# From root — starts both server and client concurrently
npm run dev

# Or separately:
npm run server   # http://localhost:5000
npm run client   # http://localhost:3000
```

## Demo Credentials

| Role      | Email                        | Password      |
|-----------|------------------------------|---------------|
| Admin     | admin@volunteerHub.org       | admin123      |
| Volunteer | james@example.com            | volunteer123  |
| Volunteer | priya@example.com (pending)  | volunteer123  |

## API Reference

### Auth
| Method | Endpoint         | Auth | Description          |
|--------|------------------|------|----------------------|
| POST   | /api/auth/register | —  | Create volunteer account |
| POST   | /api/auth/login    | —  | Login, returns JWT   |
| GET    | /api/auth/me       | ✓  | Get current user     |

### Volunteer (self)
| Method | Endpoint                    | Auth | Description         |
|--------|-----------------------------|------|---------------------|
| GET    | /api/volunteers/profile     | ✓    | Get own profile     |
| PUT    | /api/volunteers/profile     | ✓    | Update own profile  |
| GET    | /api/volunteers/activities  | ✓    | Get own activities  |

### Admin
| Method | Endpoint                             | Auth  | Description               |
|--------|--------------------------------------|-------|---------------------------|
| GET    | /api/admin/stats                     | Admin | Dashboard analytics       |
| GET    | /api/admin/volunteers                | Admin | List with search/filter/page |
| GET    | /api/admin/volunteers/:id            | Admin | Single volunteer + activities |
| PUT    | /api/admin/volunteers/:id            | Admin | Edit volunteer             |
| PATCH  | /api/admin/volunteers/:id/status     | Admin | Approve / reject / suspend |
| DELETE | /api/admin/volunteers/:id            | Admin | Delete record              |

### Activities
| Method | Endpoint        | Auth  | Description     |
|--------|-----------------|-------|-----------------|
| GET    | /api/activities | Admin | All activities  |
| POST   | /api/activities | Admin | Log new activity|

## Switching to MongoDB

1. Add `mongoose` to server dependencies: `cd server && npm install mongoose`
2. Set `MONGODB_URI` in `server/.env`
3. In `server/index.js`, import and call `connectDB()`:
   ```js
   const connectDB = require('./config/mongoose');
   connectDB();
   ```
4. Replace `require('../config/db')` in each controller with the Mongoose models from `server/models/`

## Security Notes

- Passwords hashed with bcrypt (cost factor 10)
- JWT signed with HS256, expires in 7 days (configurable)
- JWT_SECRET must be changed in production — the default is for local dev only
- Admin routes protected by both `authenticate` + `requireAdmin` middleware
- Volunteers cannot modify their own `role` or `status` fields
- Axios interceptor auto-redirects to /login on 401

## Feature Checklist

- [x] Volunteer registration (2-step form)
- [x] JWT login / logout
- [x] Protected routes with role-based redirect
- [x] Admin dashboard with live stats
- [x] Volunteer search, filter by status, paginated table
- [x] Approve / reject / suspend / reinstate workflow
- [x] Volunteer detail modal with activity history
- [x] CSV export
- [x] Activity logging (admin)
- [x] Volunteer profile view + edit
- [x] Activity history (volunteer view)
- [x] Toast notification system
- [x] Responsive sidebar layout
- [x] Mongoose models ready for MongoDB swap
- [ ] Email confirmation (needs SMTP — e.g. Nodemailer + Resend)
- [ ] File upload for ID proof (needs Multer + S3)
- [ ] Real-time notifications (needs Socket.io)
- [ ] PDF reports (needs PDFKit or Puppeteer)
