# Role-Based Authentication & Access Control Guide

## Overview

The IoT Dashboard implements a **three-tier role-based access control system** that determines what features and data each user can access.

---

## Roles & Permissions

### 🔴 **ADMIN** (Full Access)

**Color Badge:** Red (#dc2626)

**Permissions:**

- ✅ View Dashboard
- ✅ Control Relays
- ✅ View Analytics
- ✅ Manage Users (Create, Update Role, Delete users)
- ✅ Manage Devices

**Access:**

- Dashboard page (view all devices)
- Devices page (manage all devices)
- Analytics page (view all analytics)
- User Management page (admin only)

**Features:**

- Can toggle relays ON/OFF
- Can create and manage other users
- Can assign roles to users
- Can delete users
- Can view complete analytics

---

### 🔵 **OPERATOR** (Monitor & Control)

**Color Badge:** Blue (#2563eb)

**Permissions:**

- ✅ View Dashboard
- ✅ Control Relays
- ✅ View Analytics
- ❌ Cannot manage users
- ❌ Cannot manage devices (only view)

**Access:**

- Dashboard page (view all devices)
- Devices page (view and monitor)
- Analytics page (view analytics)
- ❌ User Management page (restricted)

**Features:**

- Can toggle relays ON/OFF
- Can monitor device status and data
- Can view temperature/humidity trends
- Cannot change device settings
- Cannot manage users

---

### 🟢 **VIEWER** (Read-Only Access)

**Color Badge:** Green (#059669)

**Permissions:**

- ✅ View Dashboard
- ❌ Control Relays
- ❌ View Analytics
- ❌ Manage Users
- ❌ Manage Devices

**Access:**

- Dashboard page (read-only access)
- ❌ Devices page (restricted)
- ❌ Analytics page (restricted)
- ❌ User Management page (restricted)

**Features:**

- Can view device status
- Can see temperature/humidity readings
- Can see relay state (but cannot control)
- Cannot perform any actions
- Cannot manage users

---

## How to Sign In

### Step 1: Register a New User

1. Go to the **Sign Up** page
2. Enter Email, Password, Name
3. **Note:** During signup, the default role is **"Viewer"**
   - Only admins can change roles for other users after signup
   - Self-registered users start as Viewers

### Step 2: Admin Creates Users with Specific Roles

1. **Sign in as Admin**
2. Go to **User Management** page (only visible to admins)
3. Click **"Create New User"**
4. Fill in:
   - Name
   - Email
   - Password
   - **Select Role** (Admin, Operator, or Viewer)
5. Click **Create User**
6. The new user can now sign in with their credentials

---

## Role-Based UI & Features

### Dashboard Page

All roles can access, but features vary:

```
┌─────────────────────────────────────┐
│ Dashboard                  [ROLE]   │  ← Shows your current role with color badge
│ Description based on role            │  ← Different description for each role
├─────────────────────────────────────┤
│ Status Cards (All roles can see)     │
│ ├─ Total Devices                     │
│ ├─ Online Devices                    │
│ └─ Offline Devices                   │
├─────────────────────────────────────┤
│ Device List                          │
│ ├─ Search / Filter (all roles)       │
│ └─ Select device to view             │
├─────────────────────────────────────┤
│ Device Details                       │
│ ├─ Temperature/Humidity (all roles)  │
│ ├─ Relay Control Button              │
│ │  ├─ ADMIN: Can control ✅          │
│ │  ├─ OPERATOR: Can control ✅       │
│ │  └─ VIEWER: Disabled + Warning ⚠️  │
│ └─ Charts (all roles)                │
└─────────────────────────────────────┘
```

### Sidebar Navigation

The sidebar shows different menu items based on role:

**ADMIN sees:**

- Dashboard ✅
- Devices ✅
- Analytics ✅
- User Management ✅

**OPERATOR sees:**

- Dashboard ✅
- Devices ✅
- Analytics ✅
- ~~User Management~~ (hidden)

**VIEWER sees:**

- Dashboard ✅
- ~~Devices~~ (hidden)
- ~~Analytics~~ (hidden)
- ~~User Management~~ (hidden)

---

## Permission Checks in Code

### Check if User Has Permission (In Components)

```javascript
import { useAuth } from "../context/AuthContext";

export default function MyComponent() {
  const { userRole, userPermissions, hasPermission } = useAuth();

  // Check permission
  if (hasPermission("control_relay")) {
    // Show relay control button
  }

  // Check role
  if (userRole === "admin") {
    // Show admin-only features
  }
}
```

### Restrict Routes (In App.jsx)

```javascript
<Route
  path="/admin"
  element={
    <ProtectedRoute element={<Admin />} requiredRole="admin" />
  }
/>

<Route
  path="/analytics"
  element={
    <ProtectedRoute
      element={<Analytics />}
      requiredPermission="view_analytics"
    />
  }
/>
```

---

## User Role Management (Admin Only)

### In User Management Page:

1. **View All Users** - List of all registered users
2. **Create User** - Create new user with selected role
3. **Change User Role** - Click on user, select new role from dropdown
4. **Delete User** - Remove a user (with confirmation)

Example workflow:

```
Admin Login
  ↓
Go to User Management
  ↓
Create New User:
  - Name: John Operator
  - Email: john@company.com
  - Password: SecurePass123
  - Role: Operator (dropdown)
  ↓
User created! John can now login as Operator
  ↓
John logs in → Can control relays ✅
John logs in → Analytics page accessible ✅
John logs in → User Management page blocked ✗
```

---

## Testing the Role-Based System

### Test Case 1: Admin Permissions

1. Create a user as ADMIN
2. Login with admin credentials
3. Verify all pages are accessible
4. Verify relay control button is enabled
5. Verify User Management page is accessible

### Test Case 2: Operator Permissions

1. Create a user as OPERATOR
2. Login with operator credentials
3. Verify Dashboard, Devices, Analytics are accessible
4. Verify User Management page redirects to Dashboard
5. Verify relay control works
6. Try to access User Management → Should be blocked

### Test Case 3: Viewer Permissions

1. Create a user as VIEWER
2. Login with viewer credentials
3. Verify Dashboard is accessible
4. Verify Devices page is blocked (not in sidebar)
5. Verify Analytics page is blocked
6. Verify relay control button is disabled with warning message
7. Cannot perform any write operations

---

## Data Access by Role

### Firebase Firestore Collections

Currently, **all users see all devices**. To implement stricter data isolation:

```javascript
// Example: Get only user's assigned devices
// (Future enhancement)
export const getUserDevices = async (deviceIds = []) => {
  const q = query(
    collection(db, "devices"),
    where("id", "in", deviceIds), // Filter by user assignments
  );
  return getDocs(q);
};
```

### Current Behavior:

- All roles can **read all device data** from dashboard
- Only Admins & Operators can **modify device data**
- Viewers cannot perform any modifications

---

## Security Considerations

### ✅ What's Implemented:

1. **Frontend role-based UI** - Buttons/pages hidden based on role
2. **Permission checks** - Functions check `hasPermission()` before actions
3. **Route protection** - ProtectedRoute component prevents unauthorized navigation
4. **Firestore Rules** - Backend security rules enforce role-based access (see `firebase/`)

### ⚠️ Important Notes:

1. **Always validate on the backend** - Never trust client-side permission checks alone
2. **Firebase Security Rules** - Must implement rules that check user role in Firestore
3. **API Validation** - If using a backend API, validate permissions server-side

### Example Firestore Security Rule:

```
// Only document owner or admin can read
match /devices/{document=**} {
  allow read: if request.auth != null;
  allow write: if request.auth.token.role == 'admin' ||
                  request.auth.token.role == 'operator';
}
```

---

## Environment Setup

### Test Users (Create in Admin Page)

```
ADMIN User:
  Email: admin@company.com
  Password: Admin123!
  Role: Admin

OPERATOR User:
  Email: operator@company.com
  Password: Operator123!
  Role: Operator

VIEWER User:
  Email: viewer@company.com
  Password: Viewer123!
  Role: Viewer
```

---

## Troubleshooting

### Issue: Page blocked even though I have role

**Solution:** Check sidebar - menu item might be hidden for your role. Try direct URL navigation.

### Issue: Relay control button disabled

**Solution:** Check:

1. Is device online? (Status must be "online")
2. Do you have "control_relay" permission? (Viewer role doesn't have it)

### Issue: User Management page not showing

**Solution:** Only Admins can access this. Login as Admin user.

### Issue: Relay state didn't change

**Solution:** Check console for errors. Device must be online and you must have permission.

---

## API Reference

### AuthContext Methods

```javascript
const {
  currentUser, // Firebase user object
  userRole, // Current user's role
  userPermissions, // Array of permission strings
  hasPermission, // Function to check single permission
  logout, // Logout function
} = useAuth();

// Check permission
if (hasPermission("control_relay")) {
  // User can control relays
}

// Check role
if (userRole === "admin") {
  // User is admin
}
```

### authService.js Functions

```javascript
// Register user (use by signup form)
registerUser(email, password, name, (role = "viewer"));

// Update user role (admin only)
updateUserRole(uid, newRole);

// Delete user (admin only)
deleteUser(uid);

// Get all users (admin only)
getAllUsers();

// Get all available roles
getAllRoles();
```

---

## Future Enhancements

1. **Device-level permissions** - Assign specific devices to users
2. **Custom roles** - Admin creates custom role definitions
3. **Two-factor authentication** - Add 2FA for admin accounts
4. **Activity logging** - Log all admin actions
5. **Role-based reporting** - Different reports for different roles
6. **Subscription tiers** - Different feature sets for SaaS model

---

**Last Updated:** March 24, 2026
**Status:** ✅ Fully Implemented
