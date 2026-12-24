import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./DashboardProfile.css";
import api from "../../api/axiosConfig";

const defaultProfile = {
  name: "",
  email: "",
  phone: "",
};

function getUserRole() {
  try {
    return (localStorage.getItem("eventsphere-role") || "CUSTOMER")
      .replace(/^ROLE_/i, "")
      .toUpperCase();
  } catch {
    return "CUSTOMER";
  }
}

function formatRole(role) {
  const roleNames = {
    ADMIN: "Administrator",
    ORGANIZER: "Event Organizer",
    CUSTOMER: "Customer",
  };

  return roleNames[role] || "Account Member";
}

function DashboardProfile({ onProfileUpdate }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [initialProfile, setInitialProfile] = useState(defaultProfile);
  const [role] = useState(getUserRole);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const onProfileUpdateRef = useRef(onProfileUpdate);

  useEffect(() => {
    onProfileUpdateRef.current = onProfileUpdate;
  }, [onProfileUpdate]);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/profile");
      const data = response.data || {};

      const updatedProfile = {
        name: data.fullName || "",
        email: data.email || "",
        phone: data.phoneNumber || "",
      };

      setProfile(updatedProfile);
      setInitialProfile(updatedProfile);

      localStorage.setItem(
        "eventsphere-profile",
        JSON.stringify(updatedProfile),
      );
      localStorage.setItem("eventsphere-email", updatedProfile.email);

      onProfileUpdateRef.current?.(updatedProfile.name);
    } catch (err) {
      console.error("Profile loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your profile. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSaved(false);
    setError("");
  };

  const hasChanges =
    profile.name !== initialProfile.name ||
    profile.phone !== initialProfile.phone;

  const handleSubmit = async (event) => {
    event.preventDefault();

    const fullName = profile.name.trim();
    const phoneNumber = profile.phone.trim();

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSaved(false);

      const response = await api.put("/users/profile", {
        fullName,
        phoneNumber,
      });

      const data = response.data || {};

      const updatedProfile = {
        name: data.fullName || fullName,
        email: data.email || profile.email,
        phone: data.phoneNumber ?? phoneNumber,
      };

      setProfile(updatedProfile);
      setInitialProfile(updatedProfile);

      localStorage.setItem(
        "eventsphere-profile",
        JSON.stringify(updatedProfile),
      );
      localStorage.setItem("eventsphere-email", updatedProfile.email);

      onProfileUpdateRef.current?.(updatedProfile.name);

      setSaved(true);
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update your profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const profileCompletion = useMemo(() => {
    const completedFields = [
      profile.name.trim(),
      profile.email.trim(),
      profile.phone.trim(),
    ].filter(Boolean).length;

    return Math.round((completedFields / 3) * 100);
  }, [profile]);

  if (loading) {
    return (
      <section className="dashboard-profile profile-loading">
        <div className="profile-loading-icon">✦</div>
        <h2>Loading your profile...</h2>
        <p>Please wait while we retrieve your account information.</p>
      </section>
    );
  }

  if (error && !profile.email && !profile.name) {
    return (
      <section className="dashboard-profile">
        <div className="profile-page-heading">
          <div>
            <span className="dashboard-eyebrow">ACCOUNT SETTINGS</span>
            <h1>My Profile</h1>
            <p>Manage your EventSphere account information.</p>
          </div>
        </div>

        <div className="profile-load-error">
          <div className="profile-error-icon">!</div>
          <h2>Unable to load your profile</h2>
          <p>{error}</p>

          <button
            type="button"
            className="profile-save-btn profile-retry-btn"
            onClick={fetchProfile}
          >
            Try Again →
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-profile">
      {/* PAGE HEADING */}
      <div className="profile-page-heading">
        <div>
          <span className="dashboard-eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and keep your EventSphere account
            up to date.
          </p>
        </div>

        <div className="profile-heading-badge">
          <span>✦</span>
          {formatRole(role)}
        </div>
      </div>

      {/* PROFILE OVERVIEW */}
      <div className="profile-overview-card">
        <div className="profile-overview-left">
          <div className="profile-avatar">{initials || "U"}</div>

          <div className="profile-overview-info">
            <span className="profile-overview-label">YOUR ACCOUNT</span>

            <h2>{profile.name || "Your Name"}</h2>

            <p>{profile.email || "Email not available"}</p>

            <div className="profile-member-badge">
              <span>✦</span>
              EventSphere Member
            </div>

            <div className="profile-role-badge">
              <span>◈</span>
              {formatRole(role)}
            </div>
          </div>
        </div>

        <div className="profile-completion">
          <div className="profile-completion-heading">
            <span>Profile Completion</span>
            <strong>{profileCompletion}%</strong>
          </div>

          <div
            className="profile-progress-track"
            role="progressbar"
            aria-label="Profile completion"
            aria-valuenow={profileCompletion}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="profile-progress-fill"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>

          <p>
            {profileCompletion === 100 ?
              "Your basic profile is complete."
            : "Add your missing details to complete your profile."}
          </p>

          <div className="profile-completion-fields">
            <span className={profile.name.trim() ? "is-complete" : ""}>
              {profile.name.trim() ? "✓" : "○"} Name
            </span>
            <span className={profile.email.trim() ? "is-complete" : ""}>
              {profile.email.trim() ? "✓" : "○"} Email
            </span>
            <span className={profile.phone.trim() ? "is-complete" : ""}>
              {profile.phone.trim() ? "✓" : "○"} Phone
            </span>
          </div>
        </div>
      </div>

      {/* MAIN PROFILE CONTENT */}
      <div className="profile-content-grid">
        {/* PERSONAL INFORMATION */}
        <form className="profile-form-card" onSubmit={handleSubmit}>
          <div className="profile-form-heading">
            <div>
              <span>PERSONAL INFORMATION</span>
              <h2>Edit Your Details</h2>
              <p>Update the information associated with your account.</p>
            </div>

            <span className="profile-edit-icon">✎</span>
          </div>

          <div className="profile-form-fields">
            <div className="profile-field">
              <label htmlFor="profile-name">Full Name</label>

              <input
                id="profile-name"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                maxLength={100}
              />

              <small>This name will be displayed on your profile.</small>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Email Address</label>

              <input
                id="profile-email"
                type="email"
                name="email"
                value={profile.email}
                readOnly
                autoComplete="email"
              />

              <small>
                Your registered email address cannot be edited here.
              </small>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-phone">Phone Number</label>

              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                autoComplete="tel"
                maxLength={15}
              />

              <small>Add a contact number to complete your profile.</small>
            </div>
          </div>

          <div className="profile-form-footer">
            <p>
              {hasChanges ?
                "You have unsaved changes."
              : "Your profile information is up to date."}
            </p>

            <button
              type="submit"
              className="profile-save-btn"
              disabled={saving || !hasChanges}
            >
              {saving ? "Saving..." : "Save Changes"}
              {!saving && <span> →</span>}
            </button>
          </div>

          {error && (
            <div className="profile-error-message" role="alert">
              <span>!</span>
              {error}
            </div>
          )}

          {saved && (
            <div className="profile-success-message" role="status">
              <span>✓</span>
              Profile updated successfully!
            </div>
          )}
        </form>

        {/* ACCOUNT INFORMATION */}
        <div className="profile-side-content">
          <div className="profile-info-card">
            <div className="profile-side-heading">
              <span className="profile-side-icon">◈</span>

              <div>
                <span>ACCOUNT DETAILS</span>
                <h3>Your Account</h3>
              </div>
            </div>

            <div className="profile-info-row">
              <span>Platform</span>
              <strong>EventSphere</strong>
            </div>

            <div className="profile-info-row">
              <span>Account Role</span>
              <strong>{formatRole(role)}</strong>
            </div>

            <div className="profile-info-row">
              <span>Registered Email</span>
              <strong className="profile-email-value">
                {profile.email || "Not available"}
              </strong>
            </div>

            <div className="profile-info-row">
              <span>Contact Number</span>
              <strong>{profile.phone || "Not added"}</strong>
            </div>

            <div className="profile-info-row">
              <span>Profile Completion</span>
              <strong>{profileCompletion}%</strong>
            </div>
          </div>

          {/* SECURITY INFORMATION */}
          <div className="profile-security-card">
            <div className="profile-security-icon">
              <span>♢</span>
            </div>

            <h3>Your Account Security</h3>

            <p>
              Your account is accessed using your registered credentials. Keep
              your login details private and never share your password with
              anyone.
            </p>

            <div className="profile-security-note">
              <span>✓</span>
              Keep your account information up to date.
            </div>
          </div>

          {/* PROFILE TIP */}
          <div className="profile-tip-card">
            <span className="profile-tip-label">PROFILE TIP</span>

            <h3>Make your profile complete!</h3>

            <p>
              Add your contact number and keep your personal information updated
              for a better EventSphere experience.
            </p>

            <div className="profile-tip-progress">
              <span>{profileCompletion}% completed</span>
              <span>✦</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DashboardProfile;
