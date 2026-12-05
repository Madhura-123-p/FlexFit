
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("flexfit_user"));
  } catch {
    return null;
  }
}

function Navbar() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("flexfit_token"))
  );

  const [user, setUser] = useState(getStoredUser);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function updateAuthState() {
      setIsLoggedIn(Boolean(localStorage.getItem("flexfit_token")));
      setUser(getStoredUser());
    }

    window.addEventListener("flexfit-auth-changed", updateAuthState);
    window.addEventListener("storage", updateAuthState);

    return () => {
      window.removeEventListener("flexfit-auth-changed", updateAuthState);
      window.removeEventListener("storage", updateAuthState);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    localStorage.removeItem("flexfit_token");
    localStorage.removeItem("flexfit_user");

    window.dispatchEvent(new Event("flexfit-auth-changed"));

    closeMenu();
    navigate("/login");
  }

  function handleSectionNavigation(sectionId) {
    closeMenu();

    if (window.location.pathname !== "/") {
      navigate(`/#${sectionId}`);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth"
      });
    }
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        FLEX<span>FIT</span>
        <small>HERITAGE ATHLETIC CLUB</small>
      </Link>

      <button
        type="button"
        className={`mobile-menu-toggle ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav className={`nav-links ${menuOpen ? "menu-open" : ""}`}>
        <NavLink to="/" end onClick={closeMenu}>
          Home
        </NavLink>

        <NavLink to="/exercises" onClick={closeMenu}>
          Exercises
        </NavLink>

        <NavLink to="/plans" onClick={closeMenu}>
          Workout Plans
        </NavLink>

        {isLoggedIn && (
          <NavLink to="/dashboard" onClick={closeMenu}>
            My Dashboard
          </NavLink>
        )}

        {isLoggedIn && user?.role === "admin" && (
          <NavLink to="/admin" onClick={closeMenu}>
            Admin
          </NavLink>
        )}

        <a
          href="/#about"
          onClick={(event) => {
            event.preventDefault();
            handleSectionNavigation("about");
          }}
        >
          About
        </a>

        <a
          href="/#contact"
          onClick={(event) => {
            event.preventDefault();
            handleSectionNavigation("contact");
          }}
        >
          Contact
        </a>

        {!isLoggedIn && (
          <div className="nav-auth-mobile">
            <NavLink to="/login" onClick={closeMenu}>
              Login
            </NavLink>

            <NavLink to="/register" onClick={closeMenu}>
              Register
            </NavLink>
          </div>
        )}

        {isLoggedIn && (
          <button
            type="button"
            onClick={handleLogout}
            className="nav-logout"
          >
            Logout
          </button>
        )}
      </nav>

      <Link to="/plans" className="nav-button" onClick={closeMenu}>
        Start Training <span>↗</span>
      </Link>
    </header>
  );
}

export default Navbar;
