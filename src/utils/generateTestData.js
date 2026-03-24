/**
 * Data Generation Script for IoT Dashboard
 * 
 * This script generates test data for the IoT Dashboard.
 * Run this from the browser console or modify to run via a button in the UI.
 * 
 * Usage:
 * 1. Configure Firebase in src/firebase/config.js
 * 2. Run this script in browser console or integrate into app
 * 3. Check Firestore to verify data
 */

import { db, auth } from './src/firebase/config';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { doc, setDoc, collection, addDoc, Timestamp } from 'firebase/firestore';

const testData = {
  users: [
    {
      email: 'admin@example.com',
      password: 'demo123456',
      name: 'Admin User',
      role: 'admin',
      permissions: [
        'view_dashboard',
        'control_relay',
        'view_analytics',
        'manage_users',
        'manage_devices',
      ],
    },
    {
      email: 'operator@example.com',
      password: 'demo123456',
      name: 'Operator User',
      role: 'operator',
      permissions: ['view_dashboard', 'control_relay', 'view_analytics'],
    },
    {
      email: 'viewer@example.com',
      password: 'demo123456',
      name: 'Viewer User',
      role: 'viewer',
      permissions: ['view_dashboard'],
    },
  ],
  devices: [
    {
      name: 'Living Room Temperature',
      type: 'sensor',
      status: 'online',
      temperature: 22.5,
      humidity: 55,
    },
    {
      name: 'Kitchen Humidity',
      type: 'sensor',
      status: 'online',
      temperature: 24.3,
      humidity: 65,
    },
    {
      name: 'Bedroom AC Relay',
      type: 'relay',
      status: 'online',
      relayState: false,
    },
    {
      name: 'Porch Lights',
      type: 'relay',
      status: 'offline',
      relayState: false,
    },
  ],
};

export const generateTestData = async () => {
  try {
    console.log('Starting data generation...');

    // 1. Create test users
    console.log('Creating test users...');
    for (const user of testData.users) {
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          user.email,
          user.password
        );
        const uid = userCredential.user.uid;

        // Create user document
        await setDoc(doc(db, 'users', uid), {
          uid,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions: user.permissions,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        console.log(`✅ Created user: ${user.email}`);
      } catch (error) {
        console.log(`⚠️  User ${user.email} might already exist (${error.code})`);
      }
    }

    // 2. Sign in as admin to create devices
    console.log('Signing in as admin...');
    try {
      await signInWithEmailAndPassword(auth, 'admin@example.com', 'demo123456');
    } catch (error) {
      console.log('Admin login error:', error.message);
      return;
    }

    // 3. Create test devices
    console.log('Creating test devices...');
    const deviceIds = [];
    for (const device of testData.devices) {
      const docRef = await addDoc(collection(db, 'devices'), {
        ...device,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      deviceIds.push(docRef.id);
      console.log(`✅ Created device: ${device.name}`);
    }

    // 4. Create test device data (historical data)
    console.log('Creating historical device data...');
    for (let i = 0; i < deviceIds.length; i++) {
      const deviceId = deviceIds[i];
      const device = testData.devices[i];

      // Generate 48 hours of data (every 30 minutes)
      for (let hours = 48; hours > 0; hours--) {
        const timestamp = new Date(Date.now() - hours * 60 * 60 * 1000);

        const dataPoint = {
          deviceId,
          timestamp: Timestamp.fromDate(timestamp),
        };

        if (device.type === 'sensor') {
          // Add temperature and humidity with some variation
          const tempVariation = Math.random() * 4 - 2;
          const humidityVariation = Math.random() * 10 - 5;

          dataPoint.temperature = device.temperature + tempVariation;
          dataPoint.humidity = Math.max(0, Math.min(100, device.humidity + humidityVariation));
        } else if (device.type === 'relay') {
          // Random relay states
          dataPoint.relayState = Math.random() > 0.5;
        }

        await addDoc(collection(db, 'deviceData'), dataPoint);
      }

      console.log(`✅ Created history for: ${device.name}`);
    }

    console.log('✅ Data generation completed!');
    console.log('\n📧 Test Users Created:');
    testData.users.forEach((user) => {
      console.log(`  Email: ${user.email}`);
      console.log(`  Password: ${user.password}`);
      console.log(`  Role: ${user.role}`);
      console.log('  ---');
    });

    return {
      success: true,
      message: 'Test data generated successfully',
      users: testData.users,
      deviceCount: deviceIds.length,
    };
  } catch (error) {
    console.error('❌ Error generating data:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Export for use
export default generateTestData;

/**
 * To use this script:
 * 
 * Option 1: Import and run from browser console
 * ```javascript
 * import { generateTestData } from './src/utils/generateTestData'
 * generateTestData()
 * ```
 * 
 * Option 2: Create a button in UI
 * ```jsx
 * <button onClick={() => generateTestData()}>Generate Test Data</button>
 * ```
 * 
 * Option 3: Run on component mount (useEffect)
 * ```jsx
 * useEffect(() => {
 *   generateTestData()
 * }, [])
 * ```
 */
