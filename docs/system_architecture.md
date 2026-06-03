# SYSTEM ARCHITECTURE DOCUMENT

## Architecture Type

RESTful Microservices Architecture

---

## Architecture Diagram

```text
                          +----------------------+
                          |      Frontend        |
                          | React / HTML / JS    |
                          +----------+-----------+
                                     |
                                     v

                          +----------------------+
                          |     API Gateway      |
                          | Spring Gateway       |
                          +----------+-----------+
                                     |
      ----------------------------------------------------------------
      |               |               |               |               |
      v               v               v               v               v

+-------------+ +-------------+ +-------------+ +-------------+ +-------------+
| Auth        | | User        | | Extinguisher| | Inspection  | | Reporting   |
| Service     | | Service     | | Service     | | Service     | | Service     |
+------+------+ +------+------+ +------+------+ +------+------+ +------+------+
       |               |               |               |               |
       v               v               v               v               v

   auth_db        user_db       extinguisher_db   inspection_db   reporting_db

                                     |
                                     v

                          +----------------------+
                          | Notification Service |
                          +----------+-----------+
                                     |
                                     v

                         Email Service / SMS Service
```

---

## Architecture Layers

### Presentation Layer

Provides user interfaces.

Components:

* Registration Form
* Login Form
* Dashboard
* Inspection Pages
* Reports Pages

Technology:

* React
* Tailwind CSS

---

### Gateway Layer

Responsibilities:

* Request Routing
* Authentication Validation
* Security Filtering

Technology:

* Spring Cloud Gateway

---

### Business Layer

Contains:

* Authentication Service
* User Service
* Fire Extinguisher Service
* Inspection Service
* Reporting Service
* Notification Service

---

### Data Layer

Each service owns its own database:

| Service           | Database        |
| ----------------- | --------------- |
| Authentication    | auth_db         |
| User Management   | user_db         |
| Fire Extinguisher | extinguisher_db |
| Inspection        | inspection_db   |
| Reporting         | reporting_db    |
| Notification      | notification_db |

---

## Service Communication

### Synchronous Communication

REST APIs

Examples:

* User Service → Auth Service
* Inspection Service → Extinguisher Service

### Asynchronous Communication

RabbitMQ Events

Examples:

* InspectionScheduledEvent
* MaintenanceCompletedEvent
* ExtinguisherExpiredEvent

---

## Security Architecture

Authentication:

* JWT Authentication

Authorization:

* Role-Based Access Control

Password Security:

* BCrypt Hashing

Roles:

* ADMIN
* INSPECTOR
* USER

---

## Recommended Technology Stack

Backend:

* Java Spring Boot

Frontend:

* React

Database:

* PostgreSQL

Documentation:

* Swagger/OpenAPI

Messaging:

* RabbitMQ

Deployment (implemented):

* Node.js microservices on separate ports (8080–8086), run locally for development and demo
* Optional: `docker-compose.yml` in repo (not required by exam instructions)

Service Discovery:

* Eureka Server

API Gateway:

* Spring Cloud Gateway

Security:

* Spring Security + JWT
