# CampusHire AI

Full-stack MERN Placement Readiness & AI Mock Interview Portal built for MCA/B.Tech students and college Training & Placement (T&P) cells.

Students can browse active job roles, upload PDF resumes for AI-driven heuristic skill-gap analysis against specific job descriptions, and practice role-based technical mock interviews. Placement Officers (admins) can publish and manage job roles and monitor batch-wide readiness metrics and skill gaps.

## Features

- **Role-Based Access Control (RBAC)** — Separate `student` and `admin` (Placement Officer) workflows.
- **Authentication** — Email/password auth with `bcryptjs` hashing, HS256 JWT stored in `httpOnly` cookies, and Google OAuth support.
- **Job Role Listings** — Browse, search, and filter active job roles; admins can create, update, and deactivate roles.
- **AI Resume Scanner** — Upload a PDF resume (up to 5 MB) against a selected job role to get a heuristic score, matched/missing skills, actionable feedback, and personal scan history.
- **Mock Interviews** — Role-based technical mock interview practice.
- **Admin Dashboard** — Batch-level analytics including total students, total scans, average heuristic score, and top missing skills.
- **Mock AI Fallback** — Built-in deterministic mock mode (`USE_MOCK_AI=true`) so you can run and test the app without an LLM API key.

## Tech Stack

- **Frontend (`client/`):** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend (`server/`):** Node.js, Express, MongoDB (Mongoose), Zod, Multer, `pdf-parse`, OpenAI SDK (compatible with xAI / OpenAI-compatible APIs)

## Project Structure

```text
├── client/          # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
├── server/          # Node.js + Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── validators/
└── PRD.md           # Product Requirements Document
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (local or MongoDB Atlas)

### 1. Clone the repository

```bash
git clone https://github.com/Sahilgupta73/CampusHire-Ai.git
cd CampusHire-Ai
```

### 2. Setup the Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your MongoDB URI, JWT secret, and optional Google OAuth / LLM credentials:

| Variable | Description |
| --- | --- |
| `PORT` | Server port (default: `5000`) |
| `NODE_ENV` | Environment (`development` / `production`) |
| `CLIENT_URL` | Frontend origin for CORS (default: `http://localhost:5173`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT cookies |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID (optional) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret (optional) |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback URL |
| `USE_MOCK_AI` | Set `true` for deterministic mock AI responses |
| `LLM_API_KEY` | API key for LLM provider (when `USE_MOCK_AI=false`) |
| `LLM_BASE_URL` | OpenAI-compatible base URL (e.g. `https://api.x.ai/v1`) |
| `LLM_MODEL` | Model name (e.g. `grok-2-latest`) |

Seed sample data (optional):

```bash
node src/seed.js
```

Start the backend server:

```bash
npm run dev
```

### 3. Setup the Frontend (`client/`)

Open a new terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` and connects to the API configured in `VITE_API_URL` (default: `http://localhost:5000/api`).

## Documentation

See [PRD.md](./PRD.md) for the full product requirements and database schema contracts.
