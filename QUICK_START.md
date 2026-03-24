# 🚀 Quick Start - Fix the White Screen

If you see a **Firebase Setup Page** (not a white screen), that's **GOOD!** It means the app is working and needs Firebase configuration.

## ⚡ Quick Fix (5 minutes)

### Option 1: Using .env File (Recommended)

1. **Create `.env` file** in your project root (same level as `package.json`)

2. **Add your Firebase config:**

   ```
   REACT_APP_FIREBASE_API_KEY=your_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   ```

3. **Get values from:**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click your project
   - Click ⚙️ Settings > General
   - Copy your config

4. **Restart dev server:**

   ```bash
   # Press Ctrl+C in terminal, then:
   npm run dev
   ```

5. **Refresh browser** - Should now show Login page! 🎉

### Option 2: Edit config.js Directly

Edit `src/firebase/config.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456",
};
```

---

## ✅ What You Should See

After Firebase setup:

1. **Login Page** with:
   - Email & Password fields
   - Sign up option
   - Demo credentials info

2. **To test:**
   - Create an account OR
   - Use demo credentials shown in the UI

---

## 🆘 Still Seeing White Screen?

1. **Check browser console** (F12 → Console tab)
   - Look for red errors
   - Share error messages

2. **Clear cache:**

   ```bash
   # Stop dev server (Ctrl+C)
   rm -rf node_modules/.vite
   npm run dev
   ```

3. **Check Node version:**
   ```bash
   node --version  # Should be 14+
   npm --version   # Should be 6+
   ```

---

## 📋 Firestore Setup (After Login)

After Firebase is configured, set up Firestore:

1. Go to Firebase Console
2. Click "Firestore Database"
3. Click "Create Database"
4. Start in **Test Mode** (for development)
5. Done! Collections will be created automatically

---

## 🧪 Test Login

After Firestore is ready:

1. Go to http://localhost:5174
2. Click "Sign Up" to create account
3. Use any email & password
4. Login with those credentials
5. You'll see the **Dashboard page**! 🎉

---

## 📞 Need Help?

1. Check `.env.example` for template
2. Run browser console (F12) to see errors
3. Check `SETUP_GUIDE.md` for detailed instructions

---

**That's it! You should now see the app instead of white screen.** 🚀
