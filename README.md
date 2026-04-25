# ◈ TechReport Hub

A full-stack web application for uploading, searching, viewing, and downloading technical project reports. Built with React.js, Node.js + Express, MongoDB, and Cloudinary.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Seeding](#database-seeding)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Roles & Permissions](#roles--permissions)

---

## ✨ Features

- **Authentication** — JWT-based signup/login with bcrypt password hashing
- **Role-based access** — Admin and User roles with protected routes
- **Report Upload** — PDF/DOC/DOCX upload via Cloudinary with full metadata
- **Powerful Search** — Full-text search by title, keywords, technology, domain, category
- **Smart Filters** — Filter by domain, category, sort by views/downloads/recent
- **Analytics** — Auto-tracking of views and downloads per report
- **Admin Dashboard** — Approve/reject reports, manage users, view platform stats
- **Bookmarks** — Save reports for later access
- **Ratings & Reviews** — Star ratings and text reviews per report
- **Related Reports** — Smart recommendations based on domain and technology
- **Responsive UI** — Mobile-first dark theme design

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| File Storage | Cloudinary + Multer |
| Styling | Custom CSS with CSS Variables |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (DB) |

---

## 📁 Project Structure

```
techreport-hub/
├── client/                    # React frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Navbar.js + .css
│       │   │   └── Footer.js + .css
│       │   └── reports/
│       │       └── ReportCard.js + .css
│       ├── context/
│       │   └── AuthContext.js
│       ├── pages/
│       │   ├── Home.js + .css
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Auth.css
│       │   ├── SearchReports.js + .css
│       │   ├── ReportDetail.js + .css
│       │   ├── UploadReport.js + .css
│       │   ├── EditReport.js
│       │   ├── Dashboard.js + .css
│       │   ├── AdminPanel.js + .css
│       │   ├── Categories.js + .css
│       │   └── Bookmarks.js + .css
│       ├── styles/
│       │   └── global.css
│       ├── utils/
│       │   └── api.js
│       ├── App.js
│       └── index.js
│
├── server/                    # Express backend
│   ├── config/
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── reportController.js
│   │   ├── categoryController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── validationMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Report.js
│   │   └── Category.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── reportRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── adminRoutes.js
│   │   └── userRoutes.js
│   ├── seed.js
│   ├── index.js
│   └── package.json
│
├── package.json               # Root scripts (concurrently)
├── render.yaml                # Render deployment config
├── vercel.json                # Vercel deployment config
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/techreport-hub.git
cd techreport-hub
npm run install-all
```

### 2. Configure Environment Variables

```bash
# Server
cp server/.env.example server/.env
# Fill in your values (see Environment Variables section)

# Client
cp client/.env.example client/.env
# Set REACT_APP_API_URL
```

### 3. Seed the Database

```bash
npm run seed
```

This creates 10 default categories and an admin account:
- **Email:** admin@techreporthub.com
- **Password:** admin123456

> ⚠️ Change the admin password immediately after first login!

### 4. Run Development Servers

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

## 🔑 Environment Variables

### Server (`server/.env`)

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/techreport-hub
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000

# Cloudinary (https://cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Client (`client/.env`)

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🌱 Database Seeding

```bash
npm run seed
# or
cd server && node seed.js
```

Seeds:
- 10 project categories (Final Year Project, Research Paper, Mini Project, etc.)
- 1 admin user

---

## 📡 API Reference

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Private | Get current user |
| PUT | `/api/auth/profile` | Private | Update profile |

### Reports

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/reports` | Public | Get all approved reports (search/filter/paginate) |
| GET | `/api/reports/trending` | Public | Get top trending reports |
| GET | `/api/reports/my-reports` | Private | Get user's own reports |
| GET | `/api/reports/:id` | Public | Get single report + related |
| POST | `/api/reports/upload` | Private | Upload new report (multipart) |
| PUT | `/api/reports/:id` | Private | Edit report |
| DELETE | `/api/reports/:id` | Private | Delete report |
| PUT | `/api/reports/:id/views` | Public | Increment view count |
| PUT | `/api/reports/:id/download` | Public | Increment download count + get URL |
| POST | `/api/reports/:id/rating` | Private | Add/update rating & review |
| POST | `/api/reports/:id/bookmark` | Private | Toggle bookmark |

#### Query Parameters for `GET /api/reports`

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Full-text search |
| `domain` | string | Filter by domain |
| `category` | ObjectId | Filter by category |
| `technology` | string | Filter by technology |
| `sort` | `recent` \| `views` \| `downloads` | Sort order |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 12) |

### Categories

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/categories` | Public | Get all categories |
| POST | `/api/categories` | Admin | Create category |
| PUT | `/api/categories/:id` | Admin | Update category |
| DELETE | `/api/categories/:id` | Admin | Delete category |

### Admin

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/dashboard` | Admin | Platform-wide stats |
| GET | `/api/admin/users` | Admin | List all users |
| PUT | `/api/admin/users/:id/toggle` | Admin | Activate/deactivate user |
| GET | `/api/admin/reports` | Admin | List all reports (any status) |
| PUT | `/api/admin/reports/:id/status` | Admin | Approve or reject report |

---

## 🚢 Deployment

### Backend → Render

1. Push code to GitHub
2. New Web Service on [render.com](https://render.com)
3. Root directory: `server`
4. Build: `npm install` | Start: `node index.js`
5. Add all environment variables from `server/.env`

### Frontend → Vercel

1. New project on [vercel.com](https://vercel.com)
2. Root directory: `client`
3. Build: `npm run build` | Output: `build`
4. Add env var: `REACT_APP_API_URL=https://your-render-api.onrender.com/api`

### Database → MongoDB Atlas

1. Create cluster on [mongodb.com/atlas](https://mongodb.com/atlas)
2. Add database user
3. Whitelist `0.0.0.0/0` for production, or your Render IP
4. Copy connection string to `MONGODB_URI`

---

## 👥 Roles & Permissions

| Action | Guest | User | Admin |
|--------|-------|------|-------|
| Browse & search reports | ✅ | ✅ | ✅ |
| View report details | ✅ | ✅ | ✅ |
| Download reports | ✅ | ✅ | ✅ |
| Upload reports | ❌ | ✅ | ✅ |
| Edit own reports | ❌ | ✅ | ✅ |
| Delete own reports | ❌ | ✅ | ✅ |
| Bookmark reports | ❌ | ✅ | ✅ |
| Rate reports | ❌ | ✅ | ✅ |
| Approve/reject reports | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |
| Manage categories | ❌ | ❌ | ✅ |
| View admin dashboard | ❌ | ❌ | ✅ |

---

## 📝 Notes

- Uploaded reports go into **pending** status until an admin approves them
- Admins' own uploads are auto-approved
- File size limit: **20MB** per report
- Accepted formats: **PDF, DOC, DOCX**
- Full-text search uses MongoDB text indexes on `title`, `abstract`, `keywords`, `technologies`, and `author`

---

Built with ❤️ as a second-year backend + frontend project.
