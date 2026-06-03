# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Project Title

Fire Extinguisher Management System Using RESTful Microservices

## Organization

TZW LTD

## Prepared By

Full Stack Developer

## 1. Introduction

TZW LTD is responsible for managing, inspecting, and maintaining fire extinguishers across commercial buildings and facilities.

The current Fire Extinguisher Management System uses a monolithic architecture which has become difficult to maintain and scale. The company experiences challenges such as missed inspections, poor maintenance tracking, compliance monitoring difficulties, and limited scalability.

To solve these challenges, TZW LTD intends to develop a RESTful Microservices-Based Fire Extinguisher Management System.

---

## 2. Business Problem

The current system suffers from:

* Missed inspection schedules
* Poor maintenance history tracking
* Compliance monitoring issues
* Difficult upgrades and deployments
* Limited scalability
* High maintenance costs

---

## 3. Project Objectives

The system should:

* Manage fire extinguisher inventory
* Schedule inspections
* Record maintenance activities
* Monitor compliance requirements
* Generate real-time reports
* Improve security using JWT Authentication
* Support role-based access control
* Support independent deployment of services

---

## 4. User Roles

### Admin

Responsibilities:

* Manage users
* Manage extinguishers
* Manage reports
* Manage system settings

### Inspector

Responsibilities:

* Conduct inspections
* Record maintenance activities
* Update inspection records

### User

Responsibilities:

* View extinguisher status
* Schedule inspections
* View inspection history

---

## 5. Functional Requirements

### User Management

* User registration
* User login
* User logout
* Update profile
* Change password
* Forgot password

### Authentication

* JWT token generation
* JWT token validation
* Role-based authorization

### Fire Extinguisher Management

* Register extinguisher
* Update extinguisher
* Delete extinguisher
* View extinguisher details
* View inventory

### Inspection Management

* Schedule inspection
* Record inspection results
* Track inspection history

### Maintenance Management

* Log maintenance activities
* Record recommendations
* Track maintenance history

### Notification Management

* Inspection reminders
* Expiry alerts
* Maintenance alerts

### Reporting

* Inventory reports
* Inspection reports
* Compliance reports
* Maintenance reports
* Export PDF
* Export CSV

---

## 6. Non-Functional Requirements

### Security

* JWT Authentication
* BCrypt Password Hashing
* Role-Based Access Control

### Scalability

* Independent Microservices

### Availability

* High Availability

### Performance

* Response time below 2 seconds

### Maintainability

* Loose Coupling
* Independent Deployment

---

## 7. Deliverables

* Source Code
* Swagger Documentation
* ERD
* Database Export
* UI Mockups
* Test Results
* Deployment Guide
* User Manual
