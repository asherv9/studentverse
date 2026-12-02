# STUDENTVERSE — An Intelligent Student Management Platform

> **Smarter Student Management. One Connected Platform.**

StudentVerse is a full-stack academic student management platform built for the **AI-Assisted Software Development Lab** using **React.js (Vite)**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)** following **MVC architecture**.

---

## Architecture & Folder Structure

```text
studentverse/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection via Mongoose
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Refresh, Logout, Profile
│   │   ├── studentController.js    # CRUD, Pagination, Search, Sort, MongoDB Stats
│   │   └── contactController.js    # Landing page contact form persistence
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT Bearer verification guard
│   │   ├── errorMiddleware.js      # Centralized 400/401/404/500 JSON errors
│   │   └── validateMiddleware.js   # express-validator response formatter
│   ├── models/
│   │   ├── User.js                 # Bcrypt password hashing + preferences
│   │   ├── Student.js              # Unique rollNumber/email, marks[], averageMarks
│   │   └── Contact.js              # Contact inquiries schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   └── contactRoutes.js
│   ├── seeds/
│   │   └── seedStudents.js         # Sample cohort + demo admin seed script
│   ├── tests/
│   │   └── api.test.js             # End-to-end API integration suite
│   ├── utils/
│   │   └── generateToken.js        # 7-day JWT & 30-day refresh token helpers
│   ├── app.js                      # Express app (Helmet, CORS, routes)
│   ├── server.js                   # Server entrypoint
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/             # Logo, TiltCard, ProtectedRoute
│   │   │   ├── landing/            # ContactSection
│   │   │   ├── students/           # StudentForm, ConfirmDeleteModal, StudentDetailModal
│   │   │   └── three/              # HeroSphereCanvas (R3F), ParticleField
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   ├── useCountUp.js
│   │   │   └── useReducedMotionPref.js
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── dashboard/
│   │   │       ├── OverviewPage.jsx
│   │   │       ├── StudentsPage.jsx
│   │   │       ├── AddStudentPage.jsx
│   │   │       ├── EditStudentPage.jsx
│   │   │       ├── AnalyticsPage.jsx
│   │   │       ├── ProfilePage.jsx
│   │   │       └── SettingsPage.jsx
│   │   ├── services/
│   │   │   └── api.js              # Axios client + JWT auto-refresh interceptor
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vercel.json
│   ├── vite.config.js
│   └── package.json
├── docs/
│   └── StudentVerse.postman_collection.json
├── .gitignore
└── README.md
```

---

## Local Development Setup

### 1. Prerequisites
- **Node.js** 18+ (tested with Node 26)
- **MongoDB Atlas** cluster (or local MongoDB URI)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and replace placeholders:
- `MONGO_URI`: Your MongoDB Atlas connection string (`mongodb+srv://<user>:<password>@<cluster>/studentverse?retryWrites=true&w=majority`)
- `JWT_SECRET` & `JWT_REFRESH_SECRET`: Strong random strings
- `CLIENT_URL`: `http://localhost:5173`

Seed sample data (optional, recommended for immediate dashboard charts):
```bash
npm run seed
```
Start backend API:
```bash
npm run dev
```
The API runs on `http://localhost:5000`. Verify via `GET http://localhost:5000/api/health`.

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`. In development, Vite proxies `/api/*` directly to `http://localhost:5000`.

---

## RESTful API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server and MongoDB connection status (`200`) |
| `POST` | `/api/auth/register` | Public | Register user with bcryptjs hash + 7-day JWT (`201`) |
| `POST` | `/api/auth/login` | Public | Authenticate and return JWT + refresh token (`200` / `401`) |
| `POST` | `/api/auth/refresh` | Public | Issue fresh 7-day JWT from refresh token (`200` / `401`) |
| `POST` | `/api/auth/logout` | Bearer | Stateless logout acknowledgment (`204`) |
| `GET` | `/api/auth/me` | Bearer | Fetch current authenticated user (`200`) |
| `PUT` | `/api/auth/profile` | Bearer | Update profile, preferences, or password (`200`) |
| `GET` | `/api/students` | Bearer | Paginated list (`page`, `limit`, `search`, `status`, `sort`, `order`) (`200`) |
| `GET` | `/api/students/stats` | Bearer | MongoDB aggregations for Overview & Analytics (`200`) |
| `GET` | `/api/students/:id` | Bearer | Fetch individual student (`200` / `404`) |
| `POST` | `/api/students` | Bearer | Create student with marks validation (`201` / `400`) |
| `PUT` | `/api/students/:id` | Bearer | Full student replacement (`200` / `400` / `404`) |
| `PATCH` | `/api/students/:id` | Bearer | Partial field update (`200` / `400` / `404`) |
| `DELETE` | `/api/students/:id` | Bearer | Remove student record (`200` / `404`) |
| `POST` | `/api/contact` | Public | Validate and persist contact inquiry (`201` / `400`) |

Import `docs/StudentVerse.postman_collection.json` into Postman to test all endpoints interactively.

---

## Automated Testing

Run the backend integration test suite (exercises Health, Auth Register/Login/Refresh/Logout, 401 guards, all 6 Student CRUD endpoints, pagination/search/sorting, MongoDB aggregations, and Contact form persistence against an isolated MongoDB instance):
```bash
cd backend
npm test
```

---

## Deployment Guide (Atlas + Render + Vercel)

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render dynamic IPs, or Render outbound IPs).
3. Copy the SRV connection string and replace credentials in your Render environment variables.

### 2. Backend — Render
1. Create a new **Web Service** on [Render](https://render.com) connected to your repository.
2. Set **Root Directory** to `backend`.
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGO_URI=<your_mongodb_atlas_uri>`
   - `JWT_SECRET=<strong_random_secret>`
   - `JWT_EXPIRES_IN=7d`
   - `JWT_REFRESH_SECRET=<strong_random_refresh_secret>`
   - `JWT_REFRESH_EXPIRES_IN=30d`
   - `CLIENT_URL=https://your-vercel-app.vercel.app`

### 3. Frontend — Vercel
1. Import the repository into [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. **Framework Preset**: Vite (`npm run build`, output directory `dist`).
4. Add Environment Variable:
   - `VITE_API_URL=https://your-render-backend.onrender.com/api`
5. `frontend/vercel.json` handles SPA client-side routing rewrites automatically.
