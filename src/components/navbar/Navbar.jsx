import { useState } from "react";
import "./Navbar.css";
import Logo from "../common/Logo";

function Navbar({ onNavigate, isLoggedIn = false }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleNavigation = (page) => {
    closeMenu();
    onNavigate(page);
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => handleNavigation("home")}>
        <Logo />
      </div>

      <div
        id="mobile-navigation"
        className={`mobile-drawer ${menuOpen ? "menu-open" : ""}`}
      >
        <div className="nav-links">
          <button onClick={() => handleNavigation("home")}>Home</button>

          <button onClick={() => handleNavigation("events")}>
            Explore Events
          </button>

          <button onClick={() => handleNavigation("about")}>About</button>

          {isLoggedIn && (
            <button onClick={() => handleNavigation("dashboard")}>
              Dashboard
            </button>
          )}
        </div>

        <div className="nav-actions">
          {!isLoggedIn ?
            <>
              <button
                className="login-btn"
                onClick={() => handleNavigation("login")}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => handleNavigation("register")}
              >
                Get Started
              </button>
            </>
          : <button
              className="signup-btn"
              onClick={() => handleNavigation("dashboard")}
            >
              My Dashboard
            </button>
          }
        </div>
      </div>

      <button
        type="button"
        className={`menu-toggle ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
      >
        <span />
        <span />
        <span />
      </button>

      <div
        className={`menu-overlay ${menuOpen ? "visible" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />
    </nav>
  );
}

export default Navbar;
