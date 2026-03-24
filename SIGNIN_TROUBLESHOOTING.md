# Sign-In Troubleshooting Guide

## Common Sign-In Errors & Solutions

### Error 1: "No account found with this email"

**What it means:** The email address doesn't exist in your Firebase user database.

**Solutions:**

1. **Click "Create one"** to sign up with that email first
2. Or check if you're using the correct email address
3. Make sure you're using the same email you registered with

---

### Error 2: "Invalid email or password"

**What it means:** Either:

- The password is incorrect
- The email doesn't match exactly (typo, spaces, etc.)

**Solutions:**

1. **Check your password:**
   - Click "Show" to see what you're typing
   - Make sure CAPS LOCK is off
   - Password is case-sensitive!

2. **Check your email:**
   - Look for typos or extra spaces
   - Email must match exactly what you signed up with

3. **Forgot password?**
   - Click "Forgot your password?" link
   - Enter the email
   - Check your inbox for reset link
   - Create a new password

---

### Error 3: "Invalid email format"

**What it means:** The email you entered doesn't look like a valid email.

**Solutions:**

1. Make sure email format is: `yourname@example.com`
2. Check for common mistakes:
   - Missing `@` symbol
   - Missing domain (`.com`, `.net`, etc.)
   - Extra spaces before/after

---

### Error 4: "Too many failed login attempts"

**What it means:** You tried to sign in too many times with wrong credentials. Firebase locked the account temporarily for security.

**Solutions:**

1. **Wait 15 minutes** - Account will unlock automatically
2. **Or reset your password** - Click "Forgot your password?"
3. This is normal security protection

---

### Error 5: "Network error"

**What it means:** Can't connect to Firebase servers.

**Solutions:**

1. **Check internet connection:**
   - Open google.com in another tab
   - If that doesn't load, your internet is down

2. **Check browser console** (F12):
   - Look for blocked resource errors from `firestore.googleapis.com`
   - This means a browser extension is blocking Firebase

3. **Disable browser extensions:**
   - VPN/Proxy extensions
   - Ad blockers
   - Privacy extensions
   - Then try signing in again

---

### Error 6: "This account has been disabled"

**What it means:** Admin deleted or disabled this user account.

**Solutions:**

1. Contact your admin/system administrator
2. Ask them to re-enable your account
3. Or create a new account with different email

---

## Step-by-Step Sign-In Process

### First Time Users (New Account)

```
1. Click "Create one" link
   ↓
2. Enter your details:
   • Email: your@email.com (this will be your login)
   • Password: Something secure (8+ characters)
   • Name: Your full name
   ↓
3. Click "Sign up"
   ↓
4. Account created! ✅
   ↓
5. Now go back to Sign In form
   ↓
6. Use the same email & password
```

### Existing Users (Account Created)

```
1. Enter email: your@email.com
2. Enter password: ••••••••
3. Click "Sign in"
   ↓
If successful:
  ✅ Redirected to Dashboard

If error:
  ❌ See error message above
  ❌ Check this guide
  ❌ Fix the issue & retry
```

---

## How to Create a Test Account

### For Testing Admin, Operator, Viewer Roles:

**Step 1: Create a user account**

```
1. Go to Sign Up
2. Email: yourself@test.com
3. Password: TestPass123!
4. Name: Test User
5. Sign up ✅
```

**Step 2: Make yourself admin** (in Firebase Console)

```
1. Go to Firebase Console
2. Firestore Database
3. Click "users" collection
4. Click your user document
5. Edit "role" field: change to "admin"
6. Save ✅
```

**Step 3: Sign in with new admin account**

```
1. Sign in with your test account
2. You now have admin access!
3. Go to User Management (new page)
4. Create operator & viewer test accounts
```

---

## Common Mistakes Users Make

❌ **Mistake 1: Typing wrong email**

- Fix: Carefully check your email before signing in
- Use "Show" button if unsure about password

❌ **Mistake 2: Account doesn't exist yet**

- Fix: Click "Create one" to sign up first

❌ **Mistake 3: Using gmail.com but account is gmail.co.uk**

- Fix: Use the EXACT email you signed up with

❌ **Mistake 4: CAPS LOCK is on**

- Fix: Password is case-sensitive, turn off CAPS LOCK

❌ **Mistake 5: Copy-paste email with extra spaces**

- Fix: Type carefully or use "Clear" to start fresh

❌ **Mistake 6: Browser is blocking resources**

- Fix: Disable extensions or use incognito mode

---

## How to Reset Your Password

**If you forgot your password:**

```
1. On Sign In page, click "Forgot your password?"
   ↓
2. Enter your email address
   ↓
3. Click "Send link"
   ↓
4. Check your inbox (also check Spam folder)
   ↓
5. Click the link in the email
   ↓
6. Create a new password
   ↓
7. Go back and Sign In with new password ✅
```

---

## Testing Different Roles

After creating accounts, test each role:

### Test Admin Account

```
1. Sign in with admin email/password
2. Should see:
   ✅ [ADMIN] red badge
   ✅ All 4 menu items
   ✅ "Full system access" description
```

### Test Operator Account

```
1. Sign in with operator email/password
2. Should see:
   ✅ [OPERATOR] blue badge
   ✅ 3 menu items (no User Management)
   ✅ "Monitor & Control" description
```

### Test Viewer Account

```
1. Sign in with viewer email/password
2. Should see:
   ✅ [VIEWER] green badge
   ✅ Only Dashboard menu
   ✅ "Read-only access" description
   ✅ Relay button is disabled
```

---

## Firebase Troubleshooting

### Issue: Can't see users in Firestore

**Solution:**

```
1. Firebase Console
2. Click "Firestore Database"
3. Look for "users" collection
4. If not there:
   - You haven't created an account yet
   - Or Firebase Config is wrong
   - Check config.js file
```

### Issue: User exists but can't sign in

**Possible causes:**

1. Role field missing (fix: add "role": "viewer")
2. Firestore security rules blocking read
3. Wrong Firebase credentials
4. User document corrupted

**Check in Firestore:**

```
Users should look like:
{
  uid: "abc123...",
  email: "user@example.com",
  name: "User Name",
  role: "admin",
  permissions: ["view_dashboard", ...],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

---

## Prevent Sign-In Issues

### ✅ DO:

- Use strong, memorable passwords
- Check for typos in email
- Use exact email from registration
- Update password regularly
- Enable "Remember me" on trusted devices

### ❌ DON'T:

- Share your password with anyone
- Use simple passwords like "123456"
- Forget to click "Create one" if you're new
- Use different email than you registered with
- Sign in from untrusted networks with sensitive accounts

---

## Getting Help

If you still can't sign in:

1. **Check this guide** - Most issues are listed above
2. **Check browser console** (F12):
   - Look for specific error messages
   - Network tab → check firestore.googleapis.com requests
3. **Try incognito/private mode** - Disables extensions
4. **Clear browser cache** - Sometimes helps
5. **Try different browser** - Rule out browser issues
6. **Contact admin** - If account was disabled

---

## Quick Reference

| Error Message               | Solution                           |
| --------------------------- | ---------------------------------- |
| "No account found"          | Sign up first with "Create one"    |
| "Invalid email or password" | Check password, try password reset |
| "Invalid email format"      | Email must have @ and domain       |
| "Too many attempts"         | Wait 15 minutes or reset password  |
| "Network error"             | Check internet, disable extensions |
| "Account disabled"          | Contact admin                      |

---

## Test Credentials (After Setup)

Once you've set up your accounts, use these to test different roles:

```
ADMIN:
  Email: your-registered-email@example.com
  Password: your-password
  Expected: Full access to everything

OPERATOR:
  Email: operator@test.com
  Password: Operator123!
  Expected: Can monitor & control

VIEWER:
  Email: viewer@test.com
  Password: Viewer123!
  Expected: Read-only dashboard access
```

---

**Last Updated:** March 24, 2026
**Status:** ✅ Current & Helpful
