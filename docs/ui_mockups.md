# UI Mockups — TZW FEMS

The React frontend implements all required UI screens. Screenshots can be captured from the running app at http://localhost:5173.

## Implemented Screens

### 1. Login Form
- Split layout: brand panel (gradient dark red) + sign-in card
- Email/password fields with icons
- Demo credentials displayed for examiners

### 2. User Registration Form
- First name, last name, email, password, confirm password
- Validation feedback and link to login

### 3. Dashboard
- KPI cards: total extinguishers, pending inspections, expired units, maintenance count
- Compliance progress bar
- Recent inspections list with status badges

### 4. Fire Extinguisher Management
- Searchable data table with type, size, expiry, status chips
- Modal form for register/edit (Admin & Inspector)
- Delete action (Admin only)

### 5. Inspection Scheduling
- Card list of scheduled inspections with status colors
- Schedule modal: select extinguisher, date, time
- Complete inspection button for inspectors

### 6. Maintenance Logging (Inspector/Admin)
- Maintenance history cards
- Log form: action, date, issues, notes

### 7. Reports Pages
- Tab selector for Inventory, Inspections, Compliance, Maintenance
- Live JSON data preview
- Export CSV and PDF buttons

### 8. Additional Screens
- **Profile:** update info, change password, forgot password
- **Users (Admin):** role management table
- **Notifications:** alert feed with read/unread states

## Design System

- **Primary:** Red `#DC2626` (fire safety)
- **Sidebar:** Slate 900 dark navigation
- **Typography:** Segoe UI / system sans-serif
- **Icons:** Lucide React
- **Framework:** Tailwind CSS 4

## Figma Alternative

For formal submission, export screenshots from each route or recreate in Figma using the same layout structure documented above.
