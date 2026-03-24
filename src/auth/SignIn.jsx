import { useEffect, useState } from "react";
import { loginUser, sendPasswordReset } from "../services/authService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignIn({
  email,
  setEmail,
  password,
  setPassword,
  rememberMe,
  setRememberMe,
  error,
  setError,
  success,
  setSuccess,
  loading,
  setLoading,
  showPassword,
  setShowPassword,
  onSwitchToSignUp,
}) {
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const navigate = useNavigate();
  const { currentUser, loading: authLoading } = useAuth();

  useEffect(() => {
    // Navigate only after auth state confirms login to avoid first-attempt redirect loops.
    if (!authLoading && currentUser) {
      navigate("/dashboard", { replace: true });
    }
  }, [authLoading, currentUser, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validate inputs
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password");
      setLoading(false);
      return;
    }

    try {
      await loginUser(email, password);
    } catch (err) {
      // Firebase error code mapping
      const errorCode = err.code || err.message;
      let friendlyError = "Login failed. Please try again.";

      if (errorCode.includes("auth/user-not-found")) {
        friendlyError = "No account found with this email. Please sign up first.";
      } else if (errorCode.includes("auth/wrong-password") || errorCode.includes("auth/invalid-credential")) {
        friendlyError = "Invalid email or password. Please check and try again.";
      } else if (errorCode.includes("auth/invalid-email")) {
        friendlyError = "Invalid email format. Please enter a valid email.";
      } else if (errorCode.includes("auth/too-many-requests")) {
        friendlyError = "Too many failed login attempts. Please try again later.";
      } else if (errorCode.includes("auth/user-disabled")) {
        friendlyError = "This account has been disabled. Contact support.";
      } else if (errorCode.includes("network")) {
        friendlyError = "Network error. Please check your internet connection.";
      }

      setError(friendlyError);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendPasswordReset(forgotEmail);
      setSuccess("✓ Password reset email sent! Check your inbox.");
      setTimeout(() => {
        setIsForgotPassword(false);
        setForgotEmail("");
        setSuccess("");
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Forgot Password Modal */}
      {isForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-300 rounded-2xl border border-nude-300 bg-white p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-nude-950 mb-2">Reset password</h2>
            <p className="text-sm text-nude-700 mb-6">
              Enter your email and we'll send you a link to reset your password.
            </p>

            {error && (
              <div className="mb-4 animate-in fade-in rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 animate-in fade-in rounded-lg border border-green-300 bg-green-50 p-4 text-sm text-green-700">
                {success}
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-nude-950 mb-2">
                  Email address
                </label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-nude-300 bg-white px-4 py-3 text-nude-950 placeholder-nude-500 transition-all focus:border-nude-700 focus:outline-none focus:ring-2 focus:ring-nude-700/20"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(false);
                    setError("");
                    setForgotEmail("");
                  }}
                  className="flex-1 rounded-lg border border-nude-300 px-4 py-2.5 font-semibold text-nude-700 transition-all hover:bg-nude-50 active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-gradient-to-r from-nude-700 to-nude-950 px-4 py-2.5 font-semibold text-white transition-all hover:shadow-lg disabled:opacity-50 active:scale-95"
                >
                  {loading ? "Sending..." : "Send link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && !isForgotPassword && (
        <div className="mb-4 animate-in fade-in slide-in-from-top-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex items-start gap-3 shadow-sm">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
          </div>
          <div>
            <p className="font-semibold mb-1">Login Error</p>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Success Alert */}
      {success && !isForgotPassword && (
        <div className="mb-4 animate-in fade-in slide-in-from-top-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800 flex items-start gap-3 shadow-sm">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
          </div>
          <div>
            <p className="font-semibold mb-1">Success</p>
            <p className="text-green-700">{success}</p>
          </div>
        </div>
      )}

      {/* Auth Card */}
      <div className="rounded-2xl border border-nude-300 bg-white p-8 shadow-lg backdrop-blur-sm">
        {/* Info Box - Help users who don't have account */}
        {error && (
          error.includes("No account found") || 
          error.includes("Invalid email or password")
        ) && (
          <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">💡 Tip:</span> If you don't have an account yet, click "Create one" below to sign up first. Then you can use those credentials to sign in.
            </p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email field */}
          <div className="animate-in fade-in duration-500">
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-nude-300 bg-white px-4 py-3 text-nude-950 placeholder-nude-500 transition-all focus:border-nude-700 focus:outline-none focus:ring-2 focus:ring-nude-700/20"
              required
            />
          </div>

          {/* Password field */}
          <div className="animate-in fade-in duration-500">
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-nude-300 bg-white px-4 py-3 pr-10 text-nude-950 placeholder-nude-500 transition-all focus:border-nude-700 focus:outline-none focus:ring-2 focus:ring-nude-700/20"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-nude-500 hover:text-nude-700 transition-colors"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-nude-300 text-nude-700 focus:ring-nude-700 cursor-pointer"
            />
            <label htmlFor="remember" className="text-sm text-nude-700 cursor-pointer">
              Remember me for 30 days
            </label>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading || authLoading}
            className="relative w-full mt-6 rounded-lg bg-nude-700 px-4 py-3 font-semibold text-white transition-all duration-300 hover:bg-nude-800 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:bg-nude-700"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="h-5 w-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="opacity-25"
                  />
                  <path
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    className="opacity-75"
                  />
                </svg>
                Signing in...
              </span>
            ) : (
              <>
                <span>Sign in</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-nude-300"></div>
          <span className="text-xs text-nude-700 font-medium">OR</span>
          <div className="h-px flex-1 bg-nude-300"></div>
        </div>

        {/* Forgot password link */}
        <button
          type="button"
          onClick={() => setIsForgotPassword(true)}
          className="w-full text-center text-sm font-semibold text-nude-700 transition-all hover:text-nude-950 hover:underline"
        >
          Forgot your password?
        </button>

        {/* Toggle to Sign Up */}
        <div className="mt-6 text-center">
          <p className="text-sm text-nude-700">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToSignUp}
              className="font-semibold text-nude-950 transition-all hover:text-nude-700 hover:underline"
            >
              Create one
            </button>
          </p>
        </div>
      </div>
    </>
  );
}
