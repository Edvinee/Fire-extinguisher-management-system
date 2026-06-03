# User Manual — TZW FEMS

## Getting Started

1. Open the application URL (default: http://localhost:5173)
2. Sign in with your credentials or register a new account
3. Use the sidebar to navigate between modules

## Roles

### Admin
- Manage all users and roles
- Full extinguisher CRUD
- View all reports and export PDF/CSV
- Access user management page

### Inspector
- Register and update extinguishers
- Complete inspections
- Log maintenance activities
- View reports

### User
- View extinguisher inventory
- Schedule inspections
- View inspection history and reports

## Common Tasks

### Register a Fire Extinguisher
1. Go to **Extinguishers** → **Add Extinguisher**
2. Enter serial number, location, type, size, dates, and status
3. Click **Register**

### Schedule an Inspection
1. Go to **Inspections** → **Schedule Inspection**
2. Select extinguisher, date, and time
3. Inspectors receive automatic notifications

### Log Maintenance
1. Go to **Maintenance** → **Log Maintenance**
2. Select extinguisher, describe action, issues, and recommendations

### Export Reports
1. Go to **Reports**
2. Select report type (Inventory, Inspections, Compliance, Maintenance)
3. Click **Export CSV** or **Export PDF**

### Change Password
1. Go to **Profile** → **Change Password**
2. Enter current and new password

### Reset Forgotten Password
1. Go to **Profile** → **Forgot Password**
2. Enter email to receive reset token (demo mode shows token in response)

## API Documentation

Developers and testers can use Swagger at: http://localhost:8080/api/docs
