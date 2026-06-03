# Entity Relationship Diagram (ERD)

## TZW Fire Extinguisher Management System

```mermaid
erDiagram
    User ||--o{ Inspection : schedules
    User ||--o{ Inspection : inspects
    User ||--o{ Maintenance : performs
    User ||--o{ Notification : receives
    FireExtinguisher ||--o{ Inspection : has
    FireExtinguisher ||--o{ Maintenance : has

    User {
        uuid id PK
        string firstName
        string lastName
        string email UK
        string passwordHash
        enum role
        string resetToken
        datetime resetTokenExpiry
    }

    FireExtinguisher {
        uuid id PK
        string serialNumber UK
        string location
        enum type
        enum size
        datetime installationDate
        datetime expiryDate
        enum status
    }

    Inspection {
        uuid id PK
        uuid extinguisherId FK
        uuid scheduledById FK
        uuid inspectorId FK
        datetime scheduledDate
        string scheduledTime
        enum status
        string notes
    }

    Maintenance {
        uuid id PK
        uuid extinguisherId FK
        uuid inspectorId FK
        string actionTaken
        datetime maintenanceDate
        string issuesIdentified
        string notes
    }

    Notification {
        uuid id PK
        uuid userId FK
        string type
        string message
        boolean read
    }
```

## Relationships

- **User → Inspection:** One user can schedule many inspections (`scheduledById`)
- **User → Inspection:** One inspector can complete many inspections (`inspectorId`)
- **FireExtinguisher → Inspection:** One extinguisher has many scheduled inspections
- **FireExtinguisher → Maintenance:** One extinguisher has many maintenance records
- **User → Notification:** One user receives many notifications

## Indexes & Constraints

- `User.email` — UNIQUE
- `FireExtinguisher.serialNumber` — UNIQUE
- Foreign keys with `ON DELETE CASCADE` for inspection/maintenance/notification child records
