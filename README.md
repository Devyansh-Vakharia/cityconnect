# 🏙️ CityConnect Hub — Full Stack Civic Platform

A complete MERN-stack city services platform for Mumbai with 20+ features including complaint management, government services, budget transparency, emergency SOS, and citizen engagement.

---

## 📁 Project Structure

```
cityconnect/
├── backend/                    # Node.js + Express + MongoDB API
│   ├── server.js               # Main entry point
│   ├── .env.example            # Environment variables template
│   ├── models/
│   │   ├── User.js             # User model with auth
│   │   ├── Complaint.js        # Complaint model with geo-index
│   │   └── Models.js           # All other models (bills, docs, RTI, etc.)
│   ├── routes/
│   │   ├── auth.js             # Register, login, profile
│   │   ├── complaints.js       # CRUD + upvote + status + comments
│   │   ├── documents.js        # Document applications
│   │   ├── bills.js            # Bill payments
│   │   ├── appointments.js     # Appointment booking with slots
│   │   ├── rti.js              # RTI filing and tracking
│   │   ├── budget.js           # Budget data
│   │   ├── polls.js            # Community polls + voting
│   │   ├── heatmap.js          # Geo-indexed complaint map data
│   │   ├── volunteers.js       # Volunteer events + registration
│   │   ├── environment.js      # AQI + weather (OpenWeather API)
│   │   ├── transit.js          # Transit updates
│   │   ├── emergency.js        # Emergency contacts + SOS
│   │   ├── lostfound.js        # Lost & Found bulletin
│   │   └── notifications.js    # In-app notifications
│   └── middleware/
│       ├── auth.js             # JWT protect + role authorize
│       ├── upload.js           # Multer file upload
│       └── notify.js           # SMS (Twilio) + Email + In-app
│
└── frontend/                   # Vanilla HTML + CSS + JS
    ├── index.html              # Homepage with hero, features, stats
    ├── css/
    │   └── shared.css          # Complete design system
    ├── js/
    │   └── shared.js           # API client, auth, toast, utils
    └── pages/
        ├── login.html          # Login page
        ├── register.html       # Registration with strength meter
        ├── dashboard.html      # Citizen dashboard (full)
        ├── complaints.html     # Public complaint feed + filters
        ├── complaint-submit.html # Submit with AI tagging + GPS
        ├── track.html          # Track complaint + upvote + rate
        ├── services.html       # Docs + Bills + Appointments + RTI
        ├── budget.html         # Budget transparency dashboard
        ├── polls.html          # Polls + Volunteer + Lost&Found + AQI
        ├── map.html            # Live ward heatmap
        └── emergency.html      # Emergency SOS page
```

---

## 🚀 Quick Setup

### 1. Backend

```bash
cd cityconnect/backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, etc.
npm run dev
# API running at http://localhost:5000
```

### 2. Frontend

```bash
# Simply open frontend/index.html in a browser
# OR serve with a static server:
cd cityconnect/frontend
npx serve .
# OR
python3 -m http.server 3000
```

> **Important:** Update `API_BASE` in `frontend/js/shared.js` to match your backend URL.

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGO_URI` | MongoDB connection string | ✅ Yes |
| `JWT_SECRET` | Secret key for JWT tokens | ✅ Yes |
| `TWILIO_*` | SMS notifications | Optional |
| `SMTP_*` | Email notifications | Optional |
| `OPENWEATHER_API_KEY` | AQI & weather data | Optional |
| `CLOUDINARY_*` | Image/video storage in production | Optional |

---

## 🔑 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new citizen |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Complaints
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/complaints` | Public feed with filters |
| POST | `/api/complaints` | Submit new complaint |
| GET | `/api/complaints/:id` | Get complaint detail |
| PUT | `/api/complaints/:id/upvote` | Toggle upvote |
| POST | `/api/complaints/:id/comment` | Add comment |
| PUT | `/api/complaints/:id/status` | Update status (official) |
| PUT | `/api/complaints/:id/rate` | Rate resolution |
| GET | `/api/complaints/user/mine` | My complaints |
| GET | `/api/complaints/stats/summary` | Stats for dashboard |

### Government Services
| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/documents` | Document applications |
| GET/POST | `/api/bills` | Bill management |
| PUT | `/api/bills/:id/pay` | Mark bill as paid |
| GET/POST | `/api/appointments` | Appointments |
| GET | `/api/appointments/slots` | Available time slots |
| GET/POST | `/api/rti` | RTI requests |

### Community & Smart City
| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/polls` | Public polls |
| POST | `/api/polls/:id/vote` | Cast vote |
| GET | `/api/heatmap` | Complaint map data |
| GET | `/api/volunteers` | Volunteer events |
| POST | `/api/volunteers/:id/register` | Register for event |
| GET | `/api/environment/aqi` | AQI + weather |
| GET | `/api/transit/updates` | Transit status |
| GET | `/api/emergency/contacts` | Emergency numbers |
| POST | `/api/emergency/sos` | Send SOS alert |
| GET/POST | `/api/lostfound` | Lost & Found items |
| GET/PUT | `/api/notifications` | In-app notifications |
| GET | `/api/budget` | Budget data |

---

## 🛠️ Tech Stack

### Backend
- **Node.js + Express** — REST API
- **MongoDB + Mongoose** — Database with geo-indexing
- **JWT** — Authentication
- **Multer** — File uploads
- **Twilio** — SMS notifications
- **Nodemailer** — Email notifications
- **node-cron** — Scheduled reminders

### Frontend
- **Vanilla HTML5 + CSS3 + JavaScript** — No frameworks
- **Chart.js** — Budget & complaint charts
- **Google Maps Embed** — Complaint map
- **Custom Design System** — Sora + DM Sans typography

### Third-party APIs (Optional)
- **OpenWeather API** — AQI and weather alerts
- **Cloudinary** — Production image/video storage
- **Twilio** — SMS gateway

---

## 🌟 Features

### Core Complaint System
- ✅ Submit with up to 5 photos/videos
- ✅ AI image tagging to pre-fill category
- ✅ GPS auto-detection of location
- ✅ Community upvoting with priority score
- ✅ Real-time SMS + email at every status change
- ✅ Official status management panel
- ✅ Resolution rating system
- ✅ Public comments & discussion

### Government Services
- ✅ Birth, death, domicile, NOC applications with e-signature
- ✅ Property tax, water, electricity bill payments
- ✅ Appointment booking with live slot availability
- ✅ RTI filing with 30-day deadline tracking

### Citizen Engagement
- ✅ Budget transparency with ward-level charts
- ✅ Public polls & surveys with live results
- ✅ Ward heatmap of complaint clusters
- ✅ Volunteer event registration

### Smart City
- ✅ Live AQI + weather with health advisories
- ✅ Public transit delay updates
- ✅ Emergency SOS with auto-location sharing
- ✅ Lost & Found civic bulletin board

### Platform
- ✅ Civic points & badges gamification
- ✅ Push/SMS/email notification system
- ✅ JWT authentication with role-based access
- ✅ Responsive design (mobile-first)
- ✅ Anonymous complaint submission

---

## 🔒 User Roles

| Role | Permissions |
|------|-------------|
| `citizen` | Submit complaints, vote, apply for services, book appointments |
| `official` | Update complaint status, respond to RTI, create polls |
| `admin` | Full access including budget management |

---

## 📱 Production Deployment

### Backend (Railway / Render / EC2)
```bash
npm install --production
NODE_ENV=production node server.js
```

### Frontend (Vercel / Netlify / S3)
- Upload `frontend/` folder
- Set `API_BASE` in `shared.js` to production API URL
- Enable HTTPS

### MongoDB Atlas
- Create free cluster at mongodb.com/atlas
- Add connection string to `MONGO_URI`
- Enable IP whitelist

---

## 📞 Support & Contributing

Built for Mumbai citizens. For issues, raise a complaint on the platform itself! 😄

**License:** MIT
