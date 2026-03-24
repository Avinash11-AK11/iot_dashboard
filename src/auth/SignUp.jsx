import { useState } from "react";
import { registerUser } from "../services/authService";
import { useNavigate } from "react-router-dom";

export default function SignUp({
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  name,
  setName,
  error,
  setError,
  success,
  setSuccess,
  loading,
  setLoading,
  passwordStrength,
  setPasswordStrength,
  acceptTerms,
  setAcceptTerms,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  onSwitchToSignIn,
}) {
  const navigate = useNavigate();

  const calculatePasswordStrength = (pwd) => {
    if (!pwd) return 0;
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z\d]/.test(pwd)) strength++;
    return strength;
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setPasswordStrength(calculatePasswordStrength(e.target.value));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validation
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters long.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (passwordStrength < 3) {
      setError("Password is too weak. Use uppercase, lowercase, numbers, and symbols.");
      setLoading(false);
      return;
    }

    if (!acceptTerms) {
      setError("You must accept the terms and conditions to continue.");
      setLoading(false);
      return;
    }

    try {
      await registerUser(email, password, name, "viewer");
      setSuccess("✓ Account created! Redirecting to dashboard...");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      setError(err.message || "Registration failed. Email might already exist.");
    } finally {
      setLoading(false);
    }
  };

  // Password strength indicator component
  const PasswordStrengthMeter = () => {
    const strength = calculatePasswordStrength(password);
    const strengthLabels = ["Too Weak", "Weak", "Fair", "Good", "Very Strong"];
    const strengthColors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-lime-500", "bg-green-500"];
    const strengthTextColors = ["text-red-600", "text-orange-600", "text-yellow-600", "text-lime-600", "text-green-600"];

    if (!password) return null;

    return (
      <div className="mt-3 space-y-2">
        <div className="flex gap-1.5">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                i < strength ? strengthColors[strength - 1] : "bg-gray-200"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center justify-between">
          <p className={`text-xs font-semibold ${strengthTextColors[strength - 1]}`}>
            {strengthLabels[strength - 1]}
          </p>
          {strength >= 3 && <p className="text-xs text-green-600">✓ Strong enough</p>}
        </div>
      </div>
    );
  };

  // Check if passwords match
  const passwordsMatch = confirmPassword && password === confirmPassword;
  const passwordsMismatch = confirmPassword && password !== confirmPassword;

  return (
    <>
      {/* Error Alert */}
      {error && (
        <div className="mb-4 animate-in fade-in rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-start gap-3">
          <span className="text-lg">⚠️</span>
          <div>{error}</div>
        </div>
      )}

      {/* Success Alert */}
      {success && (
        <div className="mb-4 animate-in fade-in rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 flex items-start gap-3">
          <span className="text-lg">✓</span>
          <div>{success}</div>
        </div>
      )}

      {/* Auth Card */}
      <div className="rounded-2xl border border-nude-300 bg-white p-8 shadow-lg backdrop-blur-sm">
        <form onSubmit={handleRegister} className="space-y-5">
          {/* Name field */}
          <div className="animate-in fade-in slide-in-from-top duration-500">
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Full name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full rounded-lg border border-nude-300 bg-white px-4 py-3 text-nude-950 placeholder-nude-500 transition-all focus:border-nude-700 focus:outline-none focus:ring-2 focus:ring-nude-700/20"
              required
            />
            {name && name.length >= 2 && (
              <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1">
                ✓ Looks good
              </p>
            )}
          </div>

          {/* Email field */}
          <div className="animate-in fade-in duration-500 animation-delay-100">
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
          <div className="animate-in fade-in duration-500 animation-delay-200">
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={handlePasswordChange}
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
            <PasswordStrengthMeter />
          </div>

          {/* Confirm Password field */}
          <div className="animate-in fade-in duration-500 animation-delay-300">
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Confirm password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-lg border bg-white px-4 py-3 pr-10 text-nude-950 placeholder-nude-500 transition-all focus:outline-none focus:ring-2 ${
                  passwordsMismatch
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : passwordsMatch
                    ? "border-green-300 focus:border-green-500 focus:ring-green-500/20"
                    : "border-nude-300 focus:border-nude-700 focus:ring-nude-700/20"
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-nude-500 hover:text-nude-700 transition-colors"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            {confirmPassword && (
              <p className={`mt-1.5 text-xs font-medium ${passwordsMatch ? "text-green-600" : "text-red-600"}`}>
                {passwordsMatch ? "✓ Passwords match" : "✗ Passwords do not match"}
              </p>
            )}
          </div>

          {/* Terms acceptance */}
          <div className="animate-in fade-in duration-500 animation-delay-400 flex items-start gap-3 rounded-lg border border-nude-300 bg-nude-50 p-3">
            <input
              type="checkbox"
              id="terms"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-nude-300 text-nude-700 focus:ring-nude-700 cursor-pointer"
            />
            <label htmlFor="terms" className="text-xs text-nude-700 cursor-pointer">
              I agree to the{" "}
              <a href="#" className="font-semibold text-nude-700 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="font-semibold text-nude-700 hover:underline">
                Privacy Policy
              </a>
            </label>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading || !acceptTerms || passwordsMismatch}
            className="relative w-full mt-6 rounded-lg bg-gradient-to-r from-nude-700 to-nude-950 py-3 font-semibold text-white transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 active:translate-y-0.5"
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
                Creating account...
              </span>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        {/* Toggle to Sign In */}
        <div className="mt-6 text-center">
          <p className="text-sm text-nude-700">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToSignIn}
              className="font-semibold text-nude-950 transition-all hover:text-nude-700 hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </>
  );
}
