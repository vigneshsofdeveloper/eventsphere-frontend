
import { useState } from "react";
import api from "../../api/axiosConfig";
import "./ForgotPassword.css";
import Logo from "../common/Logo";

function ForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const getErrorMessage = (err) => {
    return (
      err.response?.data?.message ||
      "Something went wrong. Please try again."
    );
  };

  // STEP 1: REQUEST OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/auth/forgot-password", {
        email: email.trim(),
      });

      setStep(2);
      setSuccess("If your account exists, an OTP has been sent to your email.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: VERIFY OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid six-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post("/auth/verify-reset-otp", {
        email: email.trim(),
        otp: otp,
      });

      setResetToken(response.data.resetToken);
      setStep(3);
      setSuccess("OTP verified successfully. Create your new password.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword.length > 100) {
      setError("Password cannot exceed 100 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/auth/reset-password", {
        email: email.trim(),
        resetToken: resetToken,
        newPassword: newPassword,
      });

      setStep(4);
      setSuccess("Your password has been changed successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // RESEND OTP
  const handleResendOtp = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/auth/forgot-password", {
        email: email.trim(),
      });

      setOtp("");
      setSuccess(
        "If your account exists, a new OTP request has been processed. Check your email."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep(1);
    setOtp("");
    setError("");
    setSuccess("");
  };

  return (
    <section className="auth-page forgot-page">
      <div className="auth-background-glow auth-glow-one"></div>
      <div className="auth-background-glow auth-glow-two"></div>

      <div className="auth-container">
        <div className="auth-brand">
          <Logo />
        </div>

        <div className="auth-layout forgot-layout">

          {/* LEFT INTRODUCTION */}
          <div className="auth-intro forgot-intro">
            <span className="auth-intro-eyebrow">
              WE'RE HERE TO HELP
            </span>

            <h1>
              Get back to
              <span> the moments.</span>
            </h1>

            <p className="auth-intro-description">
              Having trouble accessing your account? Don't worry.
              We'll guide you through the account recovery process
              so you can get back to discovering amazing experiences.
            </p>

            <div className="auth-intro-features">
              <div className="auth-feature">
                <div className="auth-feature-icon">✉</div>
                <div>
                  <h3>Email-Based Recovery</h3>
                  <p>Receive a secure OTP in your registered email.</p>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div>
                  <h3>Secure Verification</h3>
                  <p>Verify your identity before changing your password.</p>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">♡</div>
                <div>
                  <h3>Your Events Await</h3>
                  <p>Get ready to explore your next experience.</p>
                </div>
              </div>
            </div>

            <div className="auth-intro-bottom">
              <span className="auth-intro-line"></span>
              <p>YOUR EXPERIENCE MATTERS.</p>
            </div>
          </div>

          {/* PASSWORD RECOVERY CARD */}
          <div className="auth-card forgot-card">

            {/* STEP 1: EMAIL */}
            {step === 1 && (
              <>
                <div className="forgot-icon" aria-hidden="true">
                  ✉
                </div>

                <div className="auth-heading">
                  <span className="auth-eyebrow">
                    STEP 1 OF 3 · ACCOUNT RECOVERY
                  </span>

                  <h2>
                    Forgot <span>Password?</span>
                  </h2>

                  <p>
                    Enter your registered email address.
                    We'll send you a six-digit verification OTP.
                  </p>
                </div>

                <form onSubmit={handleRequestOtp} className="auth-form">
                  <div className="auth-input-group">
                    <label htmlFor="forgot-email">
                      Email Address
                    </label>

                    <input
                      id="forgot-email"
                      type="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError("");
                      }}
                      autoComplete="email"
                      required
                    />
                  </div>

                  {error && (
                    <p className="auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? "Sending OTP..." : "Send OTP"}
                    {!loading && <span>→</span>}
                  </button>
                </form>

                <button
                  type="button"
                  className="forgot-back-btn"
                  onClick={onBackToLogin}
                >
                  ← Back to Login
                </button>
              </>
            )}

            {/* STEP 2: VERIFY OTP */}
            {step === 2 && (
              <>
                <div className="forgot-icon" aria-hidden="true">
                  ✉
                </div>

                <div className="auth-heading">
                  <span className="auth-eyebrow">
                    STEP 2 OF 3 · EMAIL VERIFICATION
                  </span>

                  <h2>
                    Verify <span>OTP</span>
                  </h2>

                  <p>
                    Enter the six-digit OTP sent to
                    <strong> {email}</strong>.
                  </p>
                </div>

                <form onSubmit={handleVerifyOtp} className="auth-form">
                  <div className="auth-input-group">
                    <label htmlFor="forgot-otp">
                      Six-Digit OTP
                    </label>

                    <input
                      id="forgot-otp"
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter your OTP"
                      value={otp}
                      onChange={(e) => {
                        const value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6);

                        setOtp(value);
                        setError("");
                      }}
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                    />
                  </div>

                  {error && (
                    <p className="auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  {success && (
                    <p className="forgot-success-message" role="status">
                      {success}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                    {!loading && <span>→</span>}
                  </button>
                </form>

                <button
                  type="button"
                  className="forgot-back-btn"
                  onClick={handleResendOtp}
                  disabled={loading}
                >
                  Resend OTP
                </button>

                <button
                  type="button"
                  className="forgot-back-btn"
                  onClick={handleBackToEmail}
                  disabled={loading}
                >
                  ← Change Email
                </button>
              </>
            )}

            {/* STEP 3: CREATE NEW PASSWORD */}
            {step === 3 && (
              <>
                <div className="forgot-icon" aria-hidden="true">
                  🔒
                </div>

                <div className="auth-heading">
                  <span className="auth-eyebrow">
                    STEP 3 OF 3 · NEW PASSWORD
                  </span>

                  <h2>
                    Create <span>Password</span>
                  </h2>

                  <p>
                    OTP verified successfully. Create a new password
                    for your EventSphere account.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} className="auth-form">
                  <div className="auth-input-group">
                    <label htmlFor="new-password">
                      New Password
                    </label>

                    <input
                      id="new-password"
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setError("");
                      }}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="auth-input-group">
                    <label htmlFor="confirm-password">
                      Confirm New Password
                    </label>

                    <input
                      id="confirm-password"
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError("");
                      }}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={100}
                      required
                    />
                  </div>

                  {error && (
                    <p className="auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? "Updating Password..." : "Reset Password"}
                    {!loading && <span>→</span>}
                  </button>
                </form>
              </>
            )}

            {/* STEP 4: SUCCESS */}
            {step === 4 && (
              <div className="forgot-success">
                <div
                  className="forgot-success-icon"
                  aria-hidden="true"
                >
                  ✓
                </div>

                <span className="auth-eyebrow">
                  PASSWORD UPDATED
                </span>

                <h2>
                  All <span>Set!</span>
                </h2>

                <p>
                  Your EventSphere password has been successfully
                  updated.
                </p>

                <p className="forgot-success-message">
                  You can now log in using your new password.
                </p>

                <button
                  type="button"
                  className="auth-submit-btn"
                  onClick={onBackToLogin}
                >
                  Back to Login <span>→</span>
                </button>
              </div>
            )}

          </div>
        </div>

        <p className="auth-footer-text">
          © 2026 EventSphere. All rights reserved.
        </p>
      </div>
    </section>
  );
}

export default ForgotPassword;
