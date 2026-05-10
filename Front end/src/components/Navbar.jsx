import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      fetch(`http://localhost:3000/api/user/profile/${userId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.user && data.user.role === "admin") setIsAdmin(true);
        })
        .catch((err) => console.error("Failed to fetch user role", err));
    }

    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    navigate("/login");
  };

  const baseNavItems = [
    { name: "Home",      path: "/home",      icon: "🏠" },
    { name: "My Trips",  path: "/my-trips",  icon: "🗺️" },
    { name: "Community", path: "/community", icon: "🌐" },
    { name: "Calendar",  path: "/calendar",  icon: "📅" },
  ];
  const navItems = isAdmin
    ? [...baseNavItems, { name: "Admin", path: "/admin", icon: "⚙️" }]
    : baseNavItems;

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: "0.75rem",
          zIndex: 100,
          margin: "0.75rem auto",
          maxWidth: "calc(1280px - 2rem)",
          left: 0,
          right: 0,
        }}
      >
        <div
          style={{
            background: scrolled
              ? "rgba(255,253,249,0.88)"
              : "rgba(255,253,249,0.75)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgba(237,228,214,0.7)",
            borderRadius: "16px",
            boxShadow: scrolled
              ? "0 8px 32px rgba(26,20,16,0.12)"
              : "0 4px 16px rgba(26,20,16,0.07)",
            transition: "all 0.3s ease",
            padding: "0 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "64px",
          }}
        >
          {/* Logo */}
          <div
            onClick={() => navigate("/home")}
            style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}
          >
            <span style={{ fontSize: "1.35rem" }}>✈️</span>
            <span
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "1.4rem",
                fontWeight: 900,
                background: "linear-gradient(135deg, #c8602a, #8b3a1a)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Traveloop
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="navbar-desktop-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                style={({ isActive }) => ({
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  padding: "0.45rem 0.9rem",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? "#c8602a" : "#4a3f35",
                  background: isActive ? "rgba(200,96,42,0.08)" : "transparent",
                  textDecoration: "none",
                  transition: "all 0.2s",
                  letterSpacing: "0.01em",
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.style.background.includes("0.08")) {
                    e.currentTarget.style.background = "rgba(200,96,42,0.05)";
                    e.currentTarget.style.color = "#c8602a";
                  }
                }}
                onMouseLeave={(e) => {
                  const isActive = e.currentTarget.getAttribute("aria-current") === "page";
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#4a3f35";
                  }
                }}
              >
                <span style={{ fontSize: "0.85rem" }}>{item.icon}</span>
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {/* Profile Avatar */}
            <button
              onClick={() => navigate("/profile")}
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                background: "#f9ede4",
                border: "1.5px solid #e8a07a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.2s",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#c8602a";
                e.currentTarget.style.borderColor = "#c8602a";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#f9ede4";
                e.currentTarget.style.borderColor = "#e8a07a";
              }}
              title="Profile"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="#c8602a" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Plan Trip CTA */}
            <button
              onClick={() => navigate("/plan-trip")}
              className="navbar-plan-btn"
              style={{
                background: "#c8602a",
                color: "#fffdf9",
                border: "none",
                padding: "0.5rem 1.1rem",
                borderRadius: "8px",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#b0521f";
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 6px 18px rgba(200,96,42,0.35)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#c8602a";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              Plan Trip
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="navbar-logout-btn"
              style={{
                background: "transparent",
                border: "1.5px solid #ede4d6",
                color: "#8a7b6f",
                padding: "0.5rem 1rem",
                borderRadius: "8px",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#8a7b6f";
                e.currentTarget.style.color = "#1a1410";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#ede4d6";
                e.currentTarget.style.color = "#8a7b6f";
              }}
            >
              Logout
            </button>

            {/* Mobile Hamburger */}
            <button
              className="navbar-mobile-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              style={{
                display: "none",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "0.4rem",
                color: "#4a3f35",
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div
            style={{
              marginTop: "0.5rem",
              background: "rgba(255,253,249,0.96)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(237,228,214,0.7)",
              borderRadius: "14px",
              boxShadow: "0 8px 32px rgba(26,20,16,0.12)",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.25rem",
            }}
          >
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "10px",
                  fontSize: "0.95rem",
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? "#c8602a" : "#4a3f35",
                  background: isActive ? "rgba(200,96,42,0.08)" : "transparent",
                  textDecoration: "none",
                })}
              >
                <span>{item.icon}</span>
                {item.name}
              </NavLink>
            ))}
            <div style={{ height: "1px", background: "#ede4d6", margin: "0.5rem 0" }} />
            <button
              onClick={() => { navigate("/profile"); setIsMobileMenuOpen(false); }}
              style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.75rem 1rem", borderRadius: "10px", fontSize: "0.95rem", fontFamily: "'DM Sans', sans-serif", fontWeight: 500, color: "#4a3f35", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}
            >
              👤 Profile
            </button>
            <button
              onClick={handleLogout}
              style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.75rem 1rem", borderRadius: "10px", fontSize: "0.95rem", fontFamily: "'DM Sans', sans-serif", fontWeight: 500, color: "#b91c1c", background: "rgba(185,28,28,0.05)", border: "none", cursor: "pointer", textAlign: "left" }}
            >
              🚪 Logout
            </button>
          </div>
        )}
      </header>

      <style>{`
        @media (min-width: 768px) {
          .navbar-desktop-nav { display: flex !important; gap: 0.25rem; }
          .navbar-plan-btn    { display: flex !important; }
          .navbar-logout-btn  { display: flex !important; }
          .navbar-mobile-btn  { display: none !important; }
        }
        @media (max-width: 767px) {
          .navbar-desktop-nav { display: none !important; }
          .navbar-plan-btn    { display: none !important; }
          .navbar-logout-btn  { display: none !important; }
          .navbar-mobile-btn  { display: block !important; }
        }
      `}</style>
    </>
  );
};

export default Navbar;
