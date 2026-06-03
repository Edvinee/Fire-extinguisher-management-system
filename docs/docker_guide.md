# Docker (optional — not required for the exam)

> **Note:** The national exam instructions do **not** require Docker. Use the local setup in [README.md](../README.md) and [exam_checklist.md](exam_checklist.md): PostgreSQL + `npm run dev:microservices` + `npm run dev` (frontend).

This folder’s `docker-compose.yml` and Dockerfiles are **extra** reference material only. You can ignore them unless your instructor asks for container deployment.

---

## If you choose to use Docker later

### Prerequisites

- Docker Desktop
- Docker Compose v2

### Run

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API Gateway | http://localhost:8080 |
| Swagger | http://localhost:8080/api/docs |
| PostgreSQL | localhost:5432 |

### Stop

```bash
docker compose down
```

### SMTP in Docker

Configure SMTP in `docker-compose.yml` environment or a `.env` file (same variables as `backend/.env.example`).
