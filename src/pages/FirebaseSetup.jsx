import React from "react";

export const FirebaseSetupPage = () => {
  const handleCopyConfig = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-nude-50 to-nude-100 p-4">
      <div className="max-w-2xl rounded-2xl border border-red-300 bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-4xl font-bold text-nude-950">
            🔧 Firebase Not Configured
          </h1>
          <p className="text-nude-700">Let's set up your Firebase project!</p>
        </div>

        <div className="mb-8 space-y-6">
          {/* Step 1 */}
          <div className="rounded-lg border border-nude-300 bg-nude-50 p-4">
            <h2 className="mb-2 text-lg font-bold text-nude-950">
              Step 1: Create/Go to Firebase Project
            </h2>
            <ol className="ml-4 space-y-1 text-nude-700">
              <li>
                1. Visit{" "}
                <a
                  href="https://console.firebase.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-nude-700 underline hover:text-nude-950"
                >
                  Firebase Console
                </a>
              </li>
              <li>2. Sign in with your Google Account</li>
              <li>3. Create a new project or select existing</li>
              <li>4. Enable Authentication (Email/Password)</li>
              <li>5. Create Firestore Database (Start in test mode)</li>
            </ol>
          </div>

          {/* Step 2 */}
          <div className="rounded-lg border border-nude-300 bg-nude-50 p-4">
            <h2 className="mb-2 text-lg font-bold text-nude-950">
              Step 2: Get Your Config
            </h2>
            <ol className="ml-4 space-y-1 text-nude-700">
              <li>1. Go to Project Settings (⚙️ icon)</li>
              <li>2. Scroll to "Your apps" section</li>
              <li>3. Click "Web" app or create one</li>
              <li>4. Copy the Firebase SDK config</li>
            </ol>
          </div>

          {/* Step 3 */}
          <div className="rounded-lg border border-nude-300 bg-nude-50 p-4">
            <h2 className="mb-2 text-lg font-bold text-nude-950">
              Step 3: Add Config to Your Project
            </h2>
            <p className="mb-3 text-nude-700">Choose ONE method:</p>

            {/* Method A */}
            <div className="mb-4 rounded bg-white p-3">
              <p className="mb-2 font-semibold text-nude-950">
                Method A: Create .env file (Recommended)
              </p>
              <div className="mb-2 text-sm text-nude-700">
                Create a <code className="bg-nude-100 px-1">.env</code> file in
                your project root:
              </div>
              <div className="max-h-40 overflow-y-auto rounded bg-slate-900 p-3 font-mono text-xs text-green-400">
                <div>REACT_APP_FIREBASE_API_KEY=your_api_key</div>
                <div>REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com</div>
                <div>REACT_APP_FIREBASE_PROJECT_ID=your_project_id</div>
                <div>REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com</div>
                <div>REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_id</div>
                <div>REACT_APP_FIREBASE_APP_ID=your_app_id</div>
              </div>
              <button
                onClick={() =>
                  handleCopyConfig(
                    `REACT_APP_FIREBASE_API_KEY=your_api_key\nREACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com\nREACT_APP_FIREBASE_PROJECT_ID=your_project_id\nREACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com\nREACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_id\nREACT_APP_FIREBASE_APP_ID=your_app_id`
                  )
                }
                className="mt-2 text-xs underline text-nude-700 hover:text-nude-950"
              >
                Copy Template
              </button>
            </div>

            {/* Method B */}
            <div className="rounded bg-white p-3">
              <p className="mb-2 font-semibold text-nude-950">
                Method B: Edit config file directly
              </p>
              <div className="text-sm text-nude-700">
                Edit <code className="bg-nude-100 px-1">src/firebase/config.js</code>:
              </div>
              <div className="mt-2 max-h-40 overflow-y-auto rounded bg-slate-900 p-3 font-mono text-xs text-green-400">
                <div>const firebaseConfig = {"{"}</div>
                <div className="ml-4">apiKey: "YOUR_API_KEY",</div>
                <div className="ml-4">authDomain: "YOUR_PROJECT.firebaseapp.com",</div>
                <div className="ml-4">projectId: "YOUR_PROJECT_ID",</div>
                <div className="ml-4">storageBucket: "YOUR_PROJECT.appspot.com",</div>
                <div className="ml-4">messagingSenderId: "YOUR_ID",</div>
                <div className="ml-4">appId: "YOUR_APP_ID",</div>
                <div>{"}"};</div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="rounded-lg border border-nude-300 bg-nude-50 p-4">
            <h2 className="mb-2 text-lg font-bold text-nude-950">
              Step 4: Restart Development Server
            </h2>
            <div className="ml-4 space-y-1 text-nude-700">
              <p>1. Stop the dev server (Ctrl + C)</p>
              <p>2. Run: <code className="bg-nude-100 px-1">npm run dev</code></p>
              <p>3. Refresh your browser</p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex gap-3">
          <a
            href="https://console.firebase.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-lg bg-nude-700 px-4 py-2 text-center font-semibold text-white hover:bg-nude-950"
          >
            Go to Firebase Console →
          </a>
          <a
            href="/SETUP_GUIDE.md"
            className="flex-1 rounded-lg border border-nude-700 px-4 py-2 text-center font-semibold text-nude-700 hover:bg-nude-50"
          >
            View Setup Guide
          </a>
        </div>

        {/* Help */}
        <div className="mt-6 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
          <p className="font-semibold mb-2">💡 Need Help?</p>
          <p>
            Check the <code className="bg-white px-1">.env.example</code> file in your project for a template.
            Copy it to <code className="bg-white px-1">.env</code> and fill in your Firebase credentials.
          </p>
        </div>
      </div>
    </div>
  );
};
