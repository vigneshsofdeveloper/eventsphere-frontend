import { useState } from "react";
import "./Register.css";
import Logo from "../common/Logo";
import api from "../../api/axiosConfig";

function Register({ onSwitchToLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Object.values(formData).some((value) => !value.trim())) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phoneNumber)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/register", {
        fullName: formData.name.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        password: formData.password,
      });

      setSuccess("Account created successfully! Please sign in.");

      setFormData({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page register-page">
      <div className="auth-background-glow auth-glow-one"></div>
      <div className="auth-background-glow auth-glow-two"></div>

      <div className="auth-container">
        <div className="auth-brand">
          <Logo />
        </div>

        <div className="auth-layout register-layout">
          {/* LEFT INTRODUCTION SECTION */}
          <div className="auth-intro register-intro">
            <span className="auth-intro-eyebrow">
              YOUR NEXT EXPERIENCE STARTS HERE
            </span>

            <h1>
              Be part of
              <span> something amazing.</span>
            </h1>

            <p className="auth-intro-description">
              Create your EventSphere account and unlock a world of
              unforgettable events, exciting experiences, and effortless ticket
              booking.
            </p>

            <div className="auth-intro-features">
              <div className="auth-feature">
                <div className="auth-feature-icon">✦</div>
                <div>
                  <h3>Discover New Experiences</h3>
                  <p>Explore events that match your interests.</p>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div>
                  <h3>Easy Ticket Booking</h3>
                  <p>Reserve your tickets in just a few steps.</p>
                </div>
              </div>

              <div className="auth-feature">
                <div className="auth-feature-icon">♡</div>
                <div>
                  <h3>Keep Everything Together</h3>
                  <p>Manage bookings and favorite events in one place.</p>
                </div>
              </div>
            </div>

            <div className="auth-intro-bottom">
              <span className="auth-intro-line"></span>
              <p>Discover. Book. Experience.</p>
            </div>
          </div>

          {/* REGISTRATION FORM */}
          <div className="auth-card register-card">
            <div className="auth-heading">
              <span className="auth-eyebrow">JOIN EVENTSPHERE</span>

              <h2>
                Create <span>Account</span>
              </h2>

              <p>Sign up and start discovering amazing experiences.</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-input-group">
                <label htmlFor="register-name">Full Name</label>

                <input
                  id="register-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="register-email">Email Address</label>

                <input
                  id="register-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="register-phone">Phone Number</label>

                <input
                  id="register-phone"
                  type="tel"
                  name="phoneNumber"
                  placeholder="Enter 10-digit mobile number"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="register-password">Password</label>

                <div className="password-input-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="auth-input-group">
                <label htmlFor="register-confirm-password">
                  Confirm Password
                </label>

                <div className="password-input-wrapper">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ?
                        "Hide confirm password"
                      : "Show confirm password"
                    }
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              {success && (
                <p className="auth-success" role="status">
                  {success}
                </p>
              )}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <span> →</span>}
              </button>
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

            <p className="auth-switch-text">
              Already have an account?
              <button type="button" onClick={onSwitchToLogin}>
                Sign In
              </button>
            </p>
          </div>
        </div>

        <p className="auth-footer-text">
          © 2026 EventSphere. All rights reserved.
        </p>
      </div>
    </section>
  );
}

export default Register;
