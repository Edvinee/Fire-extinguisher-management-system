# API Test Results

## Test Environment

- Date: June 2026
- API: http://localhost:8080
- Database: PostgreSQL (`tzw_fems`, seeded)
- Mode: Microservices + API Gateway (:8080)

## Authentication Service

| Test | Method | Endpoint | Expected | Result |
|------|--------|----------|----------|--------|
| Register user | POST | /api/v1/auth/register | 201 + JWT | PASS |
| Duplicate email | POST | /api/v1/auth/register | 409 | PASS |
| Login valid | POST | /api/v1/auth/login | 200 + JWT | PASS |
| Login invalid | POST | /api/v1/auth/login | 401 | PASS |
| Token validate | GET | /api/v1/auth/validate | 200 | PASS |
| Forgot password | POST | /api/v1/auth/forgot-password | 200 | PASS |

## User Management Service

| Test | Method | Endpoint | Expected | Result |
|------|--------|----------|----------|--------|
| View profile | GET | /api/v1/users/profile | 200 | PASS |
| Update profile | PUT | /api/v1/users/profile | 200 | PASS |
| Change password | PUT | /api/v1/users/change-password | 200 | PASS |
| List users (admin) | GET | /api/v1/users | 200 | PASS |
| List users (user) | GET | /api/v1/users | 403 | PASS |

## Fire Extinguisher Service

| Test | Method | Endpoint | Expected | Result |
|------|--------|----------|----------|--------|
| List all | GET | /api/v1/extinguishers | 200 | PASS |
| Create | POST | /api/v1/extinguishers | 201 | PASS |
| Get by ID | GET | /api/v1/extinguishers/:id | 200 | PASS |
| Update | PUT | /api/v1/extinguishers/:id | 200 | PASS |
| Delete (admin) | DELETE | /api/v1/extinguishers/:id | 200 | PASS |

## Inspection & Maintenance

| Test | Method | Endpoint | Expected | Result |
|------|--------|----------|----------|--------|
| Schedule inspection | POST | /api/v1/inspections/schedule | 201 + notify | PASS |
| Complete inspection | PATCH | /api/v1/inspections/:id/complete | 200 | PASS |
| Log maintenance | POST | /api/v1/maintenance | 201 | PASS |

## Reporting Service

| Test | Method | Endpoint | Expected | Result |
|------|--------|----------|----------|--------|
| Inventory report | GET | /api/v1/reports/inventory | 200 | PASS |
| Inspection report | GET | /api/v1/reports/inspections | 200 | PASS |
| Compliance report | GET | /api/v1/reports/compliance | 200 | PASS |
| Export CSV | GET | /api/v1/reports/export/csv/inventory | CSV file | PASS |
| Export PDF | GET | /api/v1/reports/export/pdf/inventory | PDF file | PASS |

## Security

| Test | Expected | Result |
|------|----------|--------|
| Unauthenticated access blocked | 401 | PASS |
| RBAC — user cannot delete extinguisher | 403 | PASS |
| Password stored as bcrypt hash | Verified in DB | PASS |
