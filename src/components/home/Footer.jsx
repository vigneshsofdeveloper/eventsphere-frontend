import Logo from "../common/Logo";
import "./Footer.css";

function Footer({ onNavigate }) {
  const handleNavigation = (section) => {
    if (onNavigate) {
      onNavigate(section);
    }
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <footer className="footer" id="about">
      <div className="footer-container">
        {/* Brand */}
        <div className="footer-brand">
          <Logo />

          <p>
            Discover amazing events, connect with people, and create
            unforgettable experiences with EventSphere.
          </p>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram
            </a>

            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
            >
              Facebook
            </a>
          </div>
        </div>

        {/* Explore */}
        <div className="footer-column">
          <h3>Explore</h3>

          <button onClick={() => scrollToSection("home")}>Home</button>

          <button onClick={() => scrollToSection("events")}>
            Explore Events
          </button>

          <button onClick={() => scrollToSection("how-it-works")}>
            How It Works
          </button>

          <button onClick={() => scrollToSection("faq")}>FAQs</button>
        </div>

        {/* Account */}
        <div className="footer-column">
          <h3>Your Account</h3>

          <button onClick={() => handleNavigation("login")}>Login</button>

          <button onClick={() => handleNavigation("register")}>
            Create Account
          </button>

          <button onClick={() => handleNavigation("dashboard")}>
            Dashboard
          </button>
        </div>

        {/* Contact */}
        <div className="footer-column footer-contact">
          <h3>Get in Touch</h3>

          <p>Have questions or need assistance?</p>

          <a href="mailto:support@eventsphere.com">support@eventsphere.com</a>

          <span>We're here to help you.</span>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} EventSphere. All rights reserved.</p>

        <span>Made for unforgettable experiences.</span>
      </div>
    </footer>
  );
}

export default Footer;
