# Deployment Guide

## Prerequisites

- Node.js 18+
- npm 9+

## Local Deployment

### 1. Clone and install

```bash
git clone <repository-url>
cd restful
cd backend && npm install
cd ../frontend && npm install
```

### 2. Create PostgreSQL database

```sql
CREATE DATABASE tzw_fems;
```

### 3. Configure environment

Copy `backend/.env.example` to `backend/.env` and set:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/tzw_fems?schema=public"
SMTP_HOST=smtp.gmail.com
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password
```

Test connections:

```bash
cd backend
npm run db:test
npm run smtp:test
```

### 4. Initialize database

```bash
cd backend
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Start services

Terminal 1 — API:
```bash
cd backend
npm start
```

Terminal 2 — Frontend:
```bash
cd frontend
npm run build
npm run preview
# or for development: npm run dev
```

### 6. Verify

- Health: http://localhost:8080/api/health
- Swagger: http://localhost:8080/api/docs
- App: http://localhost:5173

## Database Backup

```bash
cd backend
npm run db:export
```

Backups are saved to `backend/database/exports/`.

## Production Notes

- Email verification requires working SMTP (Gmail App Password recommended)
- Set strong `JWT_SECRET` via environment variables
- Use HTTPS reverse proxy (nginx) in front of API and frontend
- Enable CORS only for your production domain
