# Code2Hire - Placement Preparation Portal (MERN Stack)

Code2Hire is a full-stack, production-ready portal engineered to help students prepare for technical placements and coding interviews. It features DSA sheet tracking, contest calendar synchronizations, markdown note logging with PDF exports, consistency streaks, leaderboard metrics, and visual progress analytics.

---

## ⚡ Key Features

- **DSA Sheets Tracker**: Supports *Striver SDE Sheet*, *Blind 75*, and *LeetCode Top 150* sheets. Filter by topic/difficulty, search titles, check progress percentages, and log completions.
- **Dynamic Contest Calendar**: Aggregates live upcoming contests from *LeetCode*, *Codeforces*, *CodeChef*, and *AtCoder* using the public Kontests API. Supports adding/editing/deleting custom mock tests.
- **Obsidian-like Notes Workspace**: Split-screen notes workspace featuring a side-by-side Markdown editor with live compiled preview. Includes client-side A4 PDF exports using `jspdf`.
- **Preparation Analytics**: Real-time Recharts visualizations showing weekly solves curve, topic masteries radar, difficulty ratio donuts, and a 30-day preparation activity heatmap.
- **Profile Integrations**: Syncs public solved counts from LeetCode GraphQL and active repos from GitHub API. Gamified achievements unlockable badge configurations (7-Day Streak, 100 Solves, etc.).
- **Global Leaderboard**: Leaderboard ranks users by total solved count and streaks.
- **Auto-Fallback In-Memory DB Mode**: If a connection to MongoDB cannot be established, the backend server automatically enters *Mock Mode*. The portal becomes fully operational instantly with mock databases, allowing complete testing (registration, login, notes, solving, streaks) without installing MongoDB!

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), React Router DOM v6, Redux Toolkit, Tailwind CSS v3, Axios, Recharts, Lucide Icons.
- **Backend**: Node.js, Express.js, JWT Authentication, bcrypt Password Hashing.
- **Database**: MongoDB Atlas / Mongoose ODM (with mock arrays fallback).
- **Service Utilities**: Nodemailer.

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed (v18+ recommended).
- [MongoDB](https://www.mongodb.com/) (Optional - the app runs in in-memory mode if MongoDB is offline!).

### 2. Configure Environment Variables
Create a `.env` file in the `server` directory (already configured with local defaults):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/code2hire
JWT_SECRET=code2hire_jwt_secret_key_123
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Launch Backend Server
From the root workspace directory, run:
```bash
cd server
npm install
npm run dev
```
*Note: If MongoDB is running on your machine, you can run `npm run seed` first to pre-load 30 popular DSA questions and sample contests into the database.*

### 4. Launch Frontend Dev Server
From the root workspace directory, run:
```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to start preparation!

---

## 📁 Project Structure

```text
client/                  # React (Vite) Frontend
├── public/
├── src/
│   ├── components/      # Reusable UI (GlassCard, Skeletons, Sidebar, Navbar)
│   ├── layouts/         # Layout wrapper (DashboardLayout for JWT validation)
│   ├── pages/           # Pages (Dashboard, DsaSheets, Notes, Profile, etc.)
│   ├── redux/           # Global State (store, authSlice)
│   ├── services/        # Fetch wrappers (api.js)
│   ├── index.css        # Root tailwind layers & custom glass classes
│   └── main.jsx         # App bootstrapping
└── tailwind.config.js   # Sleek glassmorphism theme styling

server/                  # Express.js REST Backend
├── config/              # DB connection config & Mock Db fallbacks
├── controllers/         # Express controllers (auth, problem, contest, notes, etc.)
├── middleware/          # JWT authentication checks
├── models/              # Mongoose schemas (User, Problem, Notes, Contests)
├── routes/              # Express Router endpoints
├── scripts/             # Data seeds (seed.js, problemsData.js, contestsData.js)
├── utils/               # NodeMailer email setups
└── index.js             # Express entry point
```
