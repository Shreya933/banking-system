# NovaBank — Centralized Banking Management System

Monorepo layout:

```text
Banking_System/
├── frontend/   # React + Vite UI
└── backend/    # Node + TypeScript + MongoDB API
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

See [frontend/README.md](frontend/README.md) for demo accounts and scripts.

## Backend

```bash
cd backend
cp .env.example .env   # set MONGODB_URI (Atlas URI from Compass is recommended)
npm install
npm run db:ping
npm run seed
npm run dev
```

API base: `http://localhost:5000/api`  
See [backend/README.md](backend/README.md) for routes and seeded logins.
