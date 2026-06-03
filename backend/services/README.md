# TZW FEMS Microservices

Each service is an **independently deployable** Node.js process. The API Gateway routes client requests to the correct service.

## Service Map

| Service | Folder | Port | API Prefix |
|---------|--------|------|------------|
| API Gateway | `gateway/` | 8080 | All routes (proxy) |
| Authentication | `auth-service/` | 8081 | `/api/v1/auth` |
| User Management | `user-service/` | 8082 | `/api/v1/users` |
| Fire Extinguisher | `extinguisher-service/` | 8083 | `/api/v1/extinguishers` |
| Inspection & Maintenance | `inspection-service/` | 8084 | `/api/v1/inspections`, `/api/v1/maintenance` |
| Reporting | `reporting-service/` | 8085 | `/api/v1/reports` |
| Notification | `notification-service/` | 8086 | `/api/v1/notifications` |

## Shared Code

- `backend/shared/` — Prisma client, JWT, email, middleware, DTOs
- `backend/src/routes/` — Route handlers (imported by each service)

## Run Locally

**Monolith (simple dev):**
```bash
cd backend && npm run dev
```

**Microservices + Gateway (exam demo):**
```bash
cd backend && npm run dev:microservices
```

## Health Checks

Each service: `GET http://localhost:<port>/health`

Gateway: `GET http://localhost:8080/api/health`
