# Database Schema

## Tables

### users
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| firstName | TEXT | NOT NULL |
| lastName | TEXT | NOT NULL |
| email | TEXT | UNIQUE, NOT NULL |
| passwordHash | TEXT | NOT NULL |
| role | ENUM | ADMIN, INSPECTOR, USER |
| resetToken | TEXT | NULLABLE |
| resetTokenExpiry | DATETIME | NULLABLE |
| createdAt | DATETIME | DEFAULT now() |
| updatedAt | DATETIME | AUTO UPDATE |

### fire_extinguishers
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| serialNumber | TEXT | UNIQUE, NOT NULL |
| location | TEXT | NOT NULL |
| type | ENUM | WATER, CO2, FOAM, DRY_CHEMICAL |
| size | ENUM | LB_2_5, LB_5, LB_9, LB_12 |
| installationDate | DATETIME | NOT NULL |
| expiryDate | DATETIME | NOT NULL |
| status | ENUM | ACTIVE, EXPIRED, MAINTENANCE, DECOMMISSIONED |
| createdAt | DATETIME | |
| updatedAt | DATETIME | |

### inspections
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| extinguisherId | UUID | FK → fire_extinguishers |
| scheduledById | UUID | FK → users |
| inspectorId | UUID | FK → users, NULLABLE |
| scheduledDate | DATETIME | NOT NULL |
| scheduledTime | TEXT | NOT NULL (HH:MM) |
| status | ENUM | PENDING, COMPLETED, OVERDUE, CANCELLED |
| notes | TEXT | NULLABLE |
| completedAt | DATETIME | NULLABLE |

### maintenance
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| extinguisherId | UUID | FK → fire_extinguishers |
| inspectorId | UUID | FK → users |
| actionTaken | TEXT | NOT NULL |
| maintenanceDate | DATETIME | NOT NULL |
| issuesIdentified | TEXT | NOT NULL |
| notes | TEXT | NOT NULL |

### notifications
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| userId | UUID | FK → users |
| type | TEXT | NOT NULL |
| message | TEXT | NOT NULL |
| read | BOOLEAN | DEFAULT false |
