import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE_URL = "http://localhost:3000/api/auth";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [focused, setFocused] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.status === 200) {
        const data = await res.json();
        if (data.userId) localStorage.setItem("userId", data.userId);
        navigate("/home");
      } else {
        const data = await res.json();
        setError(data.message || "Login failed");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = (name) => ({
    width: "100%",
    padding: "0.875rem 1rem",
    fontSize: "0.95rem",
    border: focused === name ? "1.5px solid var(--clay-light)" : "1.5px solid var(--sand-dark)",
    borderRadius: "var(--radius-md)",
    background: "var(--white)",
    color: "var(--ink)",
    fontFamily: "var(--font-body)",
    outline: "none",
    boxShadow: focused === name ? "0 0 0 3px rgba(200,96,42,0.1)" : "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--sand)" }}>
      {/* Left Branding Panel */}
      <div
        className="auth-brand-panel"
        style={{
          flex: 1,
          display: "none",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(160deg, #d4875a 0%, #8b3a1a 100%)",
        }}
      >
        {/* Pattern overlay */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.07) 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <div style={{ position: "absolute", inset: 0, padding: "3.5rem", display: "flex", flexDirection: "column", justifyContent: "flex-end", zIndex: 1 }}>
          <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "1.1rem", fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1.25rem" }}>
            ✈️ Traveloop
          </span>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(2rem,3.5vw,3rem)", fontWeight: 900, color: "white", lineHeight: 1.15, marginBottom: "1.25rem" }}>
            Your journey<br />
            <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.8)" }}>begins here.</em>
          </h2>
          <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.65)", maxWidth: "360px", fontFamily: "'DM Sans', sans-serif", fontWeight: 300, lineHeight: 1.7 }}>
            Discover new places, plan detailed itineraries, and share experiences with a community of explorers.
          </p>

          {/* Stats row */}
          <div style={{ display: "flex", gap: "2rem", marginTop: "3rem" }}>
            {[["10K+","Travelers"],["500+","Destinations"],["4.9★","Rating"]].map(([val, label]) => (
              <div key={label}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "white" }}>{val}</div>
                <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans',sans-serif", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        <div style={{ width: "100%", maxWidth: "460px", animation: "fadeIn 0.6s ease-out" }}>

          {/* Logo mark */}
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{ width: "52px", height: "52px", background: "var(--clay-pale)", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: "1.5rem" }}>
              ✈️
            </div>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "2rem", fontWeight: 900, color: "var(--ink)", marginBottom: "0.35rem" }}>
              Welcome Back
            </h1>
            <p style={{ color: "var(--ink-light)", fontFamily: "'DM Sans', sans-serif", fontWeight: 300, fontSize: "0.95rem" }}>
              Enter your details to access your account
            </p>
          </div>

          {/* Card */}
          <div style={{ background: "var(--white)", borderRadius: "var(--radius-xl)", border: "1.5px solid var(--sand-dark)", boxShadow: "var(--shadow-lg)", padding: "2.5rem" }}>
            {error && (
              <div style={{ padding: "0.875rem 1rem", background: "#fef2f2", color: "#b91c1c", borderRadius: "var(--radius-md)", fontSize: "0.875rem", textAlign: "center", marginBottom: "1.5rem", border: "1px solid #fecaca" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-light)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.5rem" }}>
                  Email Address
                </label>
                <input
                  type="email" name="email" value={formData.email} onChange={handleChange}
                  placeholder="you@example.com" required
                  style={inputStyle("email")}
                  onFocus={() => setFocused("email")} onBlur={() => setFocused(null)}
                />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-light)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Password
                  </label>
                  <a href="#" style={{ fontSize: "0.8rem", color: "var(--clay)", fontWeight: 500, fontFamily: "'DM Sans', sans-serif" }}>Forgot password?</a>
                </div>
                <input
                  type="password" name="password" value={formData.password} onChange={handleChange}
                  placeholder="••••••••" required
                  style={inputStyle("password")}
                  onFocus={() => setFocused("password")} onBlur={() => setFocused(null)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{ width: "100%", padding: "0.9rem", background: isLoading ? "var(--clay-light)" : "var(--clay)", color: "var(--white)", border: "none", borderRadius: "var(--radius-md)", fontFamily: "'DM Sans', sans-serif", fontSize: "1rem", fontWeight: 600, cursor: isLoading ? "not-allowed" : "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", marginTop: "0.25rem", letterSpacing: "0.01em" }}
                onMouseEnter={(e) => { if (!isLoading) { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(200,96,42,0.3)"; } }}
                onMouseLeave={(e) => { e.currentTarget.style.background = isLoading ? "var(--clay-light)" : "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                {isLoading ? (
                  <div style={{ width: "18px", height: "18px", border: "2px solid rgba(255,253,249,0.4)", borderTopColor: "var(--white)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                ) : "Sign In →"}
              </button>
            </form>

            <div style={{ marginTop: "1.75rem", textAlign: "center", fontSize: "0.875rem", color: "var(--ink-light)", fontFamily: "'DM Sans', sans-serif" }}>
              Don't have an account?{" "}
              <Link to="/signup" style={{ fontWeight: 600, color: "var(--clay)" }}>Create one →</Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes fadeIn  { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin    { to { transform: rotate(360deg); } }
        @media (min-width: 900px) { .auth-brand-panel { display: block !important; } }
      `}</style>
    </div>
  );
};

export default LoginPage;
