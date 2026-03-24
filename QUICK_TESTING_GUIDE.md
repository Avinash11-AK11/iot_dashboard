# Quick Setup & Testing Guide - Role-Based Authentication

## Quick Start - How to Sign In by Role

### Prerequisites

- App is running on `http://localhost:5173`
- Firebase is configured
- Admin user exists

---

## Step 1: Create Test Users (Admin Only)

### 1. Login as Admin First

```
Go to http://localhost:5173
→ Click "Sign Up" or use existing admin credentials
```

### 2. Navigate to User Management

```
Sidebar → "User Management" (admin only)
```

### 3. Create Three Test Users

#### **Test User 1: OPERATOR**

```
Name: John Operator
Email: operator@company.com
Password: Operator123!
Role: Operator
Click: Create User ✅
```

#### **Test User 2: VIEWER**

```
Name: Jane Viewer
Email: viewer@company.com
Password: Viewer123!
Role: Viewer
Click: Create User ✅
```

#### **Test User 3: ADMIN** (Optional, if you need another admin)

```
Name: Bob Admin
Email: admin2@company.com
Password: Admin123!
Role: Administrator
Click: Create User ✅
```

---

## Step 2: Test Each Role

### TEST CASE 1: Sign In as ADMIN (Red Badge)

```bash
1. Logout (if already logged in)
2. Email: admin@company.com
3. Password: Admin123!
4. Click Sign In
```

**✅ You should see:**

- Red "ADMIN" badge in top-right of Dashboard
- Dashboard with description: "Full system access - View & Control everything"
- Sidebar shows: Dashboard, Devices, Analytics, User Management
- Relay buttons: ENABLED (can toggle)
- Status cards: All visible
- User Management page: ACCESSIBLE

**What you CAN do:**

- View all devices ✅
- Control all relays ✅
- View analytics ✅
- Manage users (create, edit, delete) ✅
- Manage devices ✅

**What you CANNOT do:**

- Nothing! You have full access ✅

---

### TEST CASE 2: Sign In as OPERATOR (Blue Badge)

```bash
1. Logout
2. Email: operator@company.com
3. Password: Operator123!
4. Click Sign In
```

**✅ You should see:**

- Blue "OPERATOR" badge in top-right of Dashboard
- Dashboard with description: "Monitor devices & Control relays"
- Sidebar shows: Dashboard, Devices, Analytics
- Sidebar HIDES: User Management ❌
- Relay buttons: ENABLED (can toggle)

**What you CAN do:**

- View all devices ✅
- Control all relays ✅
- View analytics ✅
- Monitor device data ✅

**What you CANNOT do:**

- Manage users ❌
- Create/delete devices ❌
- Access User Management page ❌

**Testing:**

```
1. Go to Dashboard → see all devices
2. Select a relay device → Relay button is ACTIVE ✅
3. Try to access /admin → Redirected to Dashboard ❌
```

---

### TEST CASE 3: Sign In as VIEWER (Green Badge)

```bash
1. Logout
2. Email: viewer@company.com
3. Password: Viewer123!
4. Click Sign In
```

**✅ You should see:**

- Green "VIEWER" badge in top-right of Dashboard
- Dashboard with description: "Read-only dashboard access"
- Sidebar shows: Dashboard ONLY
- Sidebar HIDES: Devices, Analytics, User Management
- Relay buttons: DISABLED with warning message ⚠️

**What you CAN do:**

- View dashboard only ✅
- See device status ✅
- View temperature/humidity ✅
- Read-only access to data ✅

**What you CANNOT do:**

- Control any relays ❌
- View Devices page ❌
- View Analytics ❌
- Manage users ❌
- Perform any write operations ❌

**Testing:**

```
1. Look at sidebar → only "Dashboard" is visible
2. Try direct URL: /devices → Redirected to Dashboard ❌
3. Try direct URL: /admin → Redirected to Dashboard ❌
4. Go to Dashboard → Find a relay device
5. Try to click relay button → DISABLED with warning:
   ⚠️ Restricted: Your role (viewer) doesn't have relay
   control permission. Only Admins & Operators can
   control relays.
```

---

## Complete Test Checklist

### ADMIN Role ✅

```
□ Can login with admin credentials
□ Sees "ADMIN" red badge
□ Dashboard description shows "Full system access"
□ Sidebar shows all 4 menu items:
  - Dashboard ✅
  - Devices ✅
  - Analytics ✅
  - User Management ✅
□ Can view all devices on Dashboard ✅
□ Can toggle relay devices ON/OFF ✅
□ Can view Temperature/Humidity charts ✅
□ Can access User Management page ✅
□ Can create new users ✅
□ Can change user roles ✅
□ Can delete users ✅
□ Can access Devices page ✅
□ Can access Analytics page ✅
```

### OPERATOR Role ✅

```
□ Can login with operator credentials
□ Sees "OPERATOR" blue badge
□ Dashboard description shows "Monitor devices & Control relays"
□ Sidebar shows 3 menu items:
  - Dashboard ✅
  - Devices ✅
  - Analytics ✅
  - User Management ❌ (hidden)
□ Can view all devices ✅
□ Relay button is ENABLED
□ Can toggle relays ON/OFF ✅
□ Can view charts ✅
□ Direct URL to /admin → redirected to Dashboard ✅
□ Devices page is accessible ✅
□ Analytics page is accessible ✅
```

### VIEWER Role ✅

```
□ Can login with viewer credentials
□ Sees "VIEWER" green badge
□ Dashboard description shows "Read-only dashboard access"
□ Sidebar shows ONLY 1 menu item:
  - Dashboard ✅
  - Devices ❌ (hidden)
  - Analytics ❌ (hidden)
  - User Management ❌ (hidden)
□ Can view devices on Dashboard ✅
□ Relay button is DISABLED with warning message ⚠️
□ Cannot toggle relays ❌
□ Can view charts (read-only) ✅
□ Direct URL to /devices → redirected to Dashboard ✅
□ Direct URL to /admin → redirected to Dashboard ✅
□ Direct URL to /analytics → redirected to Dashboard ✅
```

---

## Sidebar Test (All Roles)

### Admin User Sidebar

```
┌──────────────────┐
│ IoT Dashboard    │
│                  │
│ Dashboard        │ ← Active link
│ Devices          │
│ Analytics        │
│ User Management  │ ← ADMIN ONLY
│                  │
│ Signed in as:    │
│ admin@...        │
│ [ADMIN] badge    │
│ Full Access:...  │
│                  │
│ [Logout]         │
└──────────────────┘
```

### Operator User Sidebar

```
┌──────────────────┐
│ IoT Dashboard    │
│                  │
│ Dashboard        │ ← Active link
│ Devices          │
│ Analytics        │
│                  │
│ Signed in as:    │
│ operator@...     │
│ [OPERATOR]       │
│ Operator: Monitor│
│ & Control...     │
│                  │
│ [Logout]         │
└──────────────────┘
```

### Viewer User Sidebar

```
┌──────────────────┐
│ IoT Dashboard    │
│                  │
│ Dashboard        │ ← ONLY VISIBLE
│                  │
│                  │
│                  │
│ Signed in as:    │
│ viewer@...       │
│ [VIEWER]         │
│ Viewer:          │
│ Read-only...     │
│                  │
│ [Logout]         │
└──────────────────┘
```

---

## Browser Console Testing

### Log Current User Info

```javascript
// Open DevTools Console (F12)
// Navigate to Dashboard
// Paste this:

const userRole = document.evaluate(
  "//div[contains(text(), 'ADMIN') or contains(text(), 'OPERATOR') or contains(text(), 'VIEWER')]",
  document,
  null,
  XPathResult.FIRST_ORDERED_NODE_TYPE,
  null,
).singleNodeValue?.textContent;

console.log("Current Role:", userRole);
```

### Check Network Requests

```
1. Open DevTools → Network tab
2. Login with different roles
3. Watch for:
   - Authentication request
   - User data request from Firestore
   - Permission checks
```

---

## Common Issues & Solutions

### Issue: Can't find User Management button

**Solution:** You're not logged in as Admin. Only Admins see User Management in sidebar.

### Issue: Relay button is disabled/grayed out

**Reason:** Could be either:

1. **Device is offline** - Button shows as disabled when device status ≠ "online"
2. **You don't have permission** - Viewers can't control relays
3. **Both reasons** - Check device status first

### Issue: Can see Devices page but it says "read-only"

**Solution:** You're logged in as admin or operator but only admins can add/edit devices.

### Issue: Getting redirected from /admin page

**Solution:** You're not admin. Admin role is required. Check:

- Is your `userRole` actually "admin"?
- Check Sidebar - does it show "User Management"?

### Issue: Relay control button works but nothing happens

**Solution:** Check console for errors. Possible reasons:

1. Database write error
2. Permission denied in Firebase rules
3. Device doesn't have relayState field

---

## Simulated User Workflows

### Workflow 1: Morning Facility Check (Operator)

```
1. Operator logs in
2. Sees Dashboard with device status
3. All devices show "Online"
4. Temperature readings normal
5. No relay changes needed
6. Views Analytics page
7. Everything looks good ✅
8. Logs out
```

### Workflow 2: Emergency Relay Control (Operator)

```
1. Operator notices issue
2. Toggles pump relay OFF
3. Sees success message
4. Verifies relay state updated
5. Contacts admin if needed
6. Toggles relay back ON
```

### Workflow 3: Access Demonstration (Viewer)

```
1. Viewer logs in
2. Sees Dashboard
3. Cannot see Devices (hidden)
4. Cannot see Analytics (hidden)
5. Wants to toggle relay
6. Button is disabled ⚠️ with explanation
7. Notes it says "Only Admins & Operators can control"
8. Understands their limitations ✅
```

### Workflow 4: User Management (Admin)

```
1. Admin logs in
2. Goes to User Management page
3. Sees all three users created
4. Changes operator → admin
5. Operator now has admin access ✅
6. Creates new viewer user
7. New user can login immediately
8. Deletes test viewer user
```

---

## Performance Notes

### Expected Load Times (First Load)

- Dashboard: ~2-3 seconds (loads device data from Firestore)
- Devices: ~2-3 seconds (loads all devices)
- Analytics: ~2-3 seconds
- User Management: ~1-2 seconds

### Firebase Queries

- Dashboard loads: `devices` collection
- Analytics loads: `deviceData` collection (aggregated)
- User Management loads: `users` collection

---

## Debugging Tips

### Enable Debug Logging

```javascript
// In browser console:
localStorage.setItem("DEBUG", "true");
```

### Check User Role in Console

```javascript
// In browser console on any page:
const authContext = JSON.parse(sessionStorage.getItem("authContext"));
console.log(authContext.userRole);
```

### Check Firestore Data

```
1. Open Firebase Console
2. Go to Firestore Database
3. Check `users` collection
4. Verify user documents have:
   - uid
   - email
   - name
   - role
   - permissions (array)
```

---

## Summary: Role Matrix

| Feature        | Admin | Operator | Viewer |
| -------------- | ----- | -------- | ------ |
| View Dashboard | ✅    | ✅       | ✅     |
| View Devices   | ✅    | ✅       | ❌     |
| View Analytics | ✅    | ✅       | ❌     |
| Control Relay  | ✅    | ✅       | ❌     |
| Create Device  | ✅    | ❌       | ❌     |
| Edit Device    | ✅    | ❌       | ❌     |
| Delete Device  | ✅    | ❌       | ❌     |
| Create User    | ✅    | ❌       | ❌     |
| Edit User Role | ✅    | ❌       | ❌     |
| Delete User    | ✅    | ❌       | ❌     |
| Access /admin  | ✅    | ❌       | ❌     |

---

**Ready to test! 🚀**
