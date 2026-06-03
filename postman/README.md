# Postman Collection — TZW FEMS

## Import

1. Open Postman
2. **Import** → select both files:
   - `TZW-FEMS.postman_collection.json`
   - `TZW-FEMS.postman_environment.json`
3. Select environment **TZW FEMS - Local**

## Usage

1. Run **Login (Admin)** — saves JWT to `{{token}}` automatically
2. Run other requests — Bearer auth is applied collection-wide
3. Gateway base URL: `http://localhost:8080/api/v1`

## Folders

| Folder | Microservice |
|--------|----------------|
| 0. Gateway | Health check |
| 1. Authentication | auth-service |
| 2. User Management | user-service |
| 3. Fire Extinguisher | extinguisher-service |
| 4. Inspection | inspection-service |
| 5. Reporting | reporting-service |
| 6. Notification | notification-service |
