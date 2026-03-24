import { useState } from "react";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

export default function Auth() {
  // State management
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSwitchToSignUp = () => {
    setIsRegister(true);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setPasswordStrength(0);
    setAcceptTerms(false);
  };

  const handleSwitchToSignIn = () => {
    setIsRegister(false);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setPasswordStrength(0);
    setAcceptTerms(false);
  };

  return (
    <div className="relative flex min-h-screen bg-gradient-to-br from-nude-50 via-nude-100 to-nude-50">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-96 -right-96 h-96 w-96 rounded-full bg-gradient-to-b from-nude-500 to-nude-700 opacity-10 blur-3xl"></div>
        <div className="absolute -bottom-96 -left-96 h-96 w-96 rounded-full bg-gradient-to-t from-nude-700 to-nude-500 opacity-10 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 h-64 w-64 rounded-full bg-gradient-to-r from-nude-500 to-nude-300 opacity-5 blur-3xl"></div>
      </div>

      {/* Left Side - Marketing/Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:flex-1 flex-col items-center justify-center p-12 text-white">
        <div className="relative z-10 max-w-md text-center">
          <div className="mb-8 inline-block rounded-2xl bg-gradient-to-br from-nude-700 to-nude-950 p-4 shadow-2xl">
            <svg
              className="h-12 w-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          
          <h2 className="text-4xl font-bold text-nude-950 mb-4">IoT Dashboard</h2>
          <p className="text-lg text-nude-700 mb-8">Smart Device Monitoring & Control</p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-nude-700">
              <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-nude-700 text-white">
                ✓
              </div>
              <span className="font-medium">Real-time device monitoring</span>
            </div>
            <div className="flex items-center gap-3 text-nude-700">
              <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-nude-700 text-white">
                ✓
              </div>
              <span className="font-medium">Advanced analytics & insights</span>
            </div>
            <div className="flex items-center gap-3 text-nude-700">
              <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-nude-700 text-white">
                ✓
              </div>
              <span className="font-medium">Enterprise-grade security</span>
            </div>
            <div className="flex items-center gap-3 text-nude-700">
              <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-nude-700 text-white">
                ✓
              </div>
              <span className="font-medium">Seamless device integration</span>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-nude-300">
            <p className="text-sm text-nude-700 mb-4">Trusted by industry leaders</p>
            <p className="text-xs text-nude-700">Used by 10,000+ organizations worldwide</p>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="inline-block lg:hidden mb-4 rounded-2xl bg-gradient-to-br from-nude-700 to-nude-950 p-3 shadow-lg">
              <svg
                className="h-8 w-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-nude-950">
              {isRegister ? "Create account" : "Welcome back"}
            </h1>
            <p className="mt-2 text-sm text-nude-700">
              {isRegister
                ? "Join thousands monitoring their devices"
                : "Sign in to your account to continue"}
            </p>
          </div>

          {/* Render SignIn or SignUp based on isRegister */}
          {isRegister ? (
            <SignUp
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
              name={name}
              setName={setName}
              error={error}
              setError={setError}
              success={success}
              setSuccess={setSuccess}
              loading={loading}
              setLoading={setLoading}
              passwordStrength={passwordStrength}
              setPasswordStrength={setPasswordStrength}
              acceptTerms={acceptTerms}
              setAcceptTerms={setAcceptTerms}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              onSwitchToSignIn={handleSwitchToSignIn}
            />
          ) : (
            <SignIn
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              rememberMe={rememberMe}
              setRememberMe={setRememberMe}
              error={error}
              setError={setError}
              success={success}
              setSuccess={setSuccess}
              loading={loading}
              setLoading={setLoading}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              onSwitchToSignUp={handleSwitchToSignUp}
            />
          )}

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-nude-700">
            <p>© 2026 IoT Dashboard. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
