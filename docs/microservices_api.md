# Microservices Identification & API Design

## Service Map

| Microservice | Port (monolith) | Database | Key Endpoints |
|--------------|-----------------|----------|---------------|
| Authentication Service | 8080 | Shared SQLite | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/validate` |
| User Management Service | 8080 | Shared SQLite | `/users/profile`, `/users/change-password`, `/users` |
| Fire Extinguisher Service | 8080 | Shared SQLite | `/extinguishers`, `/extinguishers/:id` |
| Inspection & Maintenance Service | 8080 | Shared SQLite | `/inspections`, `/inspections/schedule`, `/maintenance` |
| Reporting Service | 8080 | Shared SQLite | `/reports/inventory`, `/reports/compliance`, `/reports/export/*` |
| Notification Service | 8080 | Shared SQLite | `/notifications` |

> **Exam note:** Services are implemented as modular Express routers sharing one deployable API gateway pattern. Each module can be split into independent Spring Boot / Node services per the HLD document.

## OpenAPI Documentation

Full contract: `backend/swagger/openapi.yaml`  
Interactive UI: http://localhost:8080/api/docs

## Security

- JWT Bearer authentication on protected routes
- RBAC: `ADMIN`, `INSPECTOR`, `USER`
- bcrypt password hashing (12 rounds)
