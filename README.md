# README - Authentication System with Roles (Admin/User)

## Description

This project is an authentication system with two role types (administrator and regular user) that uses JSON Server as a simulated backend. It includes:

- User login and registration
- Role-based dashboard differentiation
- Admin panel for product management
- Role-based route protection

## File Structure

```bash 
/project
│
├── app/
│   ├── views/
│   │   ├── login.html       # Login view
│   │   ├── register.html    # Registration view
│   │   ├── dashboard.html   # Regular user view
│   │   └── admin.html       # Admin view
│   │
│   ├── main.css             # Main styles
│   ├── main.js              # Entry point
│   └── router.js            # Routing logic
│
├── db.json                  # Simulated database
├── index.html               # Main HTML file
└── README.md                # This file
```

## Initial Setup

1. **Install JSON Server**

   If you don't have it installed:
   ```bash
   npm install -g json-server
   ```

2. **Start the server**:
   ```bash
   json-server db.json
   ```

3. **Launch the application**:
   - Open `index.html` in your browser or use a local server like VSCode's Live Server.

## Test Credentials

### Administrator
- **Email:** organizer@example.com
- **Password:** Admin

### Regular User
- **Email:** attendee@example.com
- **Password:** attendee

## Features

### For All Users
- Login and registration
- Basic profile information display

### Administrator Only
- Product management:
  - Add new products
  - View product list
  - Delete products
```