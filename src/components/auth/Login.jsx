import { useState } from "react";
import "./Login.css";
import Logo from "../common/Logo";
import api from "../../api/axiosConfig";

function Login({ onSwitchToRegister, onForgotPassword, onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  // Save login notification
  const saveLoginNotification = (email) => {
    try {
      const saved = localStorage.getItem("eventsphere-notifications");
      const notifications = saved ? JSON.parse(saved) : [];

      const existingNotifications =
        Array.isArray(notifications) ? notifications : [];

      const now = new Date();

      const newNotification = {
        id: `login-${now.getTime()}`,
        title: "Welcome Back!",
        message: `You successfully logged in to EventSphere as ${email}.`,
        time: now.toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        icon: "🔐",
        read: false,
        type: "LOGIN",
        createdAt: now.toISOString(),
      };

      localStorage.setItem(
        "eventsphere-notifications",
        JSON.stringify([newNotification, ...existingNotifications]),
      );
    } catch (error) {
      console.error("Unable to save login notification:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const loginData = response.data;

      if (!loginData?.token) {
        throw new Error(
          "Login response does not contain an authentication token.",
        );
      }

      if (!loginData?.role) {
        throw new Error(
          "Login response does not contain the user's role. Please check the backend login response.",
        );
      }

      // Store JWT
      localStorage.setItem("eventsphere-token", loginData.token);

      // Store email
      localStorage.setItem(
        "eventsphere-email",
        loginData.email || formData.email.trim(),
      );

      // Store user role
      localStorage.setItem("eventsphere-role", loginData.role.toUpperCase());

      // Save login notification
      saveLoginNotification(loginData.email || formData.email.trim());

      // Notify App.jsx that login succeeded
      if (onLoginSuccess) {
        onLoginSuccess(loginData);
      }
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Login failed. Please check your credentials and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-background-glow auth-glow-one"></div>
      <div className="auth-background-glow auth-glow-two"></div>

      <div className="auth-container">
        <div className="auth-brand">
          <Logo />
        </div>

        <div className="auth-layout">
          {/* LEFT: EVENTSPHERE INTRODUCTION */}
          <div className="auth-intro">
            <div className="auth-intro-content">
              <span className="auth-intro-badge">
                <span className="auth-badge-dot"></span>
                YOUR WORLD OF EXPERIENCES
              </span>

              <h1>
                Make room for
                <span> unforgettable </span>
                moments.
              </h1>

              <p className="auth-intro-description">
                Discover exciting events, connect with experiences you love, and
                make every moment count. Your next great experience starts with
                EventSphere.
              </p>

              <div className="auth-feature-list">
                <div className="auth-feature-item">
                  <div className="auth-feature-icon">✦</div>
                  <div>
                    <h3>Discover Amazing Events</h3>
                    <p>Explore music, technology, arts, festivals and more.</p>
                  </div>
                </div>

                <div className="auth-feature-item">
                  <div className="auth-feature-icon">♧</div>
                  <div>
                    <h3>Simple Ticket Booking</h3>
                    <p>Find your event and reserve your place with ease.</p>
                  </div>
                </div>

                <div className="auth-feature-item">
                  <div className="auth-feature-icon">◈</div>
                  <div>
                    <h3>Everything in One Place</h3>
                    <p>Keep track of your bookings, favorites and updates.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="auth-intro-bottom">
              <div className="auth-bottom-line"></div>
              <p>
                Discover it. Book it. Experience it.
                <span> — EventSphere</span>
              </p>
            </div>

            <div className="auth-decoration auth-decoration-one"></div>
            <div className="auth-decoration auth-decoration-two"></div>
          </div>

          {/* RIGHT: LOGIN FORM */}
          <div className="auth-card">
            <div className="auth-heading">
              <span className="auth-eyebrow">WELCOME BACK</span>
              <h2>
                Sign in to <span>EventSphere</span>
              </h2>
              <p>Your next experience is just a sign in away.</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-input-group">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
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
                <label htmlFor="login-password">Password</label>

                <div className="password-input-wrapper">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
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

              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={onForgotPassword}
                >
                  Forgot Password?
                </button>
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
                {loading ? "Signing In..." : "Sign In"}
                {!loading && <span> →</span>}
              </button>
            </form>

            <div className="auth-divider">
              <span>NEW TO EVENTSPHERE?</span>
            </div>

            <p className="auth-switch-text">
              Don't have an account?
              <button type="button" onClick={onSwitchToRegister}>
                Create Account
              </button>
            </p>

            <div className="auth-card-note">
              <span>✦</span>
              <p>Great experiences are waiting for you.</p>
            </div>
          </div>
        </div>

        <p className="auth-footer-text">
          © 2026 EventSphere. All rights reserved.
        </p>
      </div>
    </section>
  );
}

export default Login;
