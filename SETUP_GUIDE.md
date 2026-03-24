# IoT Dashboard - Complete Setup Guide

## 🎯 Project Overview

A professional IoT Dashboard built with React, Firebase, and Tailwind CSS featuring:

- ✅ Real-time device monitoring
- ✅ Historical data visualization with charts
- ✅ Device control (relay ON/OFF)
- ✅ Role-Based Access Control (RBAC)
- ✅ User management
- ✅ Beautiful nude color theme
- ✅ Responsive design

## 📋 Prerequisites

- Node.js 14+ and npm
- Firebase account (free tier works)
- Modern browser

## 🔧 Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable authentication (Email/Password)
4. Create a Firestore database (Start in test mode)
5. Copy your Firebase config

### 3. Update Firebase Config

Edit `src/firebase/config.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_ID",
  storageBucket: "YOUR_BUCKET",
  messagingSenderId: "YOUR_ID",
  appId: "YOUR_APP_ID",
};
```

### 4. Setup Firestore Database

Create the following collections in Firestore:

#### Users Collection

```json
{
  "uid": "auto",
  "email": "admin@example.com",
  "name": "Admin User",
  "role": "admin",
  "permissions": [
    "view_dashboard",
    "control_relay",
    "view_analytics",
    "manage_users",
    "manage_devices"
  ],
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

#### Devices Collection

```json
{
  "id": "auto",
  "name": "Living Room Temperature",
  "type": "sensor",
  "status": "online",
  "temperature": 25.5,
  "humidity": 60,
  "lastActive": "timestamp",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

#### DeviceData Collection

```json
{
  "id": "auto",
  "deviceId": "device_id",
  "temperature": 25.5,
  "humidity": 60,
  "relayState": false,
  "timestamp": "timestamp"
}
```

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

## 🔐 Role-Based Access Control

### Admin

- ✅ Full access to all features
- ✅ User management
- ✅ Device management
- ✅ View analytics
- ✅ Control relays

### Operator

- ✅ View dashboard
- ✅ Control relays
- ✅ View analytics
- ❌ Cannot manage users

### Viewer

- ✅ View dashboard only
- ✅ View analytics
- ❌ Cannot control devices

## 📊 Features

### Dashboard

- Real-time device status
- Temperature and humidity monitoring
- Device selection with detailed view
- Historical charts (temperature, humidity)
- Online/offline status indicator
- Quick device control

### Devices Management

- View all devices
- Create new devices
- Device type selection (sensor/relay)
- Device status tracking

### Analytics

- Historical data visualization
- Customizable time ranges (1h to 30d)
- Multiple chart types
- Temperature and humidity trends

### User Management (Admin Only)

- Create new users
- Assign roles
- Update user roles
- Delete users
- View permissions

## 🎨 Color Palette

```
Dark Brown:    #3A2D28
Medium Brown:  #A48374
Tan:           #CBAD8D
Light Gray:    #D1C7BD
Off White:     #EBE3DB
White:         #F1EDE6
```

## 📁 Project Structure

```
src/
├── components/          # Reusable components
│   ├── Sidebar.jsx
│   ├── DeviceCard.jsx
│   ├── Charts.jsx
│   └── UI.jsx
├── context/            # React Context
│   └── AuthContext.jsx
├── pages/             # Page components
│   ├── Dashboard.jsx
│   ├── Devices.jsx
│   ├── Analytics.jsx
│   ├── Admin.jsx
│   └── Login.jsx
├── routes/            # Route protection
│   └── ProtectedRoute.jsx
├── services/          # API services
│   ├── authService.js
│   ├── deviceService.js
│   └── permissionService.js
├── firebase/          # Firebase config
│   └── config.js
├── App.jsx
├── main.jsx
└── index.css
```

## 🧪 Testing Guide

### Create Test Users

```javascript
// Use the admin panel to create users:
// Email: admin@example.com, Password: demo123456, Role: Admin
// Email: operator@example.com, Password: demo123456, Role: Operator
// Email: viewer@example.com, Password: demo123456, Role: Viewer
```

### Add Test Devices

1. Login as Admin
2. Go to Devices page
3. Click "+ Add Device"
4. Create devices:
   - Living Room Sensor (type: sensor)
   - Kitchen Relay (type: relay)

### Add Test Data

In Firebase Console, manually add device data to `deviceData` collection:

```json
{
  "deviceId": "device_id_here",
  "temperature": 25.5,
  "humidity": 65,
  "timestamp": "current_timestamp"
}
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Firebase Hosting (Optional)

```bash
npm install -g firebase-tools
firebase login
firebase init
firebase deploy
```

## 🛠️ Troubleshooting

### Users not showing up

- Check Firestore Rules (set to test mode)
- Verify user document structure

### Data not displaying in charts

- Check device data format
- Ensure timestamps are valid

### Permission errors

- Verify user role in Firestore
- Check permission service configuration

## 📖 Key Technologies

- **React 19** - UI Framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Firebase** - Backend & Auth
- **Recharts** - Data visualization
- **React Router** - Navigation

## 🎓 For Internship

This project demonstrates:

1. ✅ Full-stack web development
2. ✅ Authentication and authorization
3. ✅ Real-time data handling
4. ✅ Database design
5. ✅ UI/UX best practices
6. ✅ Security practices
7. ✅ Code organization and architecture

## 📝 License

MIT

---

**Built with ❤️ for IoT Excellence**
