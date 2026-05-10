import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_BASE_URL = "http://localhost:3000/api/auth";

const SignupPage = () => {
  const [formData, setFormData] = useState({
    username: "", email: "", password: "", profilePic: "",
    firstName: "", lastName: "", phoneNumber: "", city: "", country: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [focused, setFocused] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, profilePic: reader.result }));
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/signup`, formData, {
        headers: { "Content-Type": "application/json" },
      });
      setSuccess(res.data?.message || "Account created successfully.");
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || "Signup failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (name) => ({
    width: "100%",
    padding: "0.75rem 1rem",
    fontSize: "0.9rem",
    border: focused === name ? "1.5px solid var(--clay-light)" : "1.5px solid var(--sand-dark)",
    borderRadius: "var(--radius-md)",
    background: "var(--white)",
    color: "var(--ink)",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    boxShadow: focused === name ? "0 0 0 3px rgba(200,96,42,0.1)" : "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  });

  const labelStyle = {
    display: "block",
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "var(--ink-light)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: "0.4rem",
  };

  const fields = [
    { name: "username",    label: "Username",     type: "text",     placeholder: "Choose a username",  required: true  },
    { name: "email",       label: "Email",         type: "email",    placeholder: "you@example.com",    required: true  },
    { name: "firstName",   label: "First Name",    type: "text",     placeholder: "First name",         required: true  },
    { name: "lastName",    label: "Last Name",     type: "text",     placeholder: "Last name",          required: true  },
    { name: "password",    label: "Password",      type: "password", placeholder: "••••••••",           required: true  },
    { name: "phoneNumber", label: "Phone Number",  type: "tel",      placeholder: "+1 234 567 890",    required: true  },
    { name: "city",        label: "City",          type: "text",     placeholder: "Your city",          required: true  },
    { name: "country",     label: "Country",       type: "text",     placeholder: "Your country",       required: true  },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--sand)" }}>

      {/* Left Form Panel */}
      <div style={{ flex: 1.4, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        <div style={{ width: "100%", maxWidth: "680px", animation: "fadeIn 0.6s ease-out" }}>

          <div style={{ marginBottom: "2rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--clay)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
              <span style={{ width: "20px", height: "1.5px", background: "var(--clay)", display: "inline-block" }} />
              Join Traveloop
            </div>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "2.25rem", fontWeight: 900, color: "var(--ink)", marginBottom: "0.35rem", lineHeight: 1.1 }}>
              Create Your Account
            </h1>
            <p style={{ color: "var(--ink-light)", fontFamily: "'DM Sans', sans-serif", fontWeight: 300, fontSize: "0.95rem" }}>
              Start planning your dream vacations today
            </p>
          </div>

          <div style={{ background: "var(--white)", borderRadius: "var(--radius-xl)", border: "1.5px solid var(--sand-dark)", boxShadow: "var(--shadow-lg)", padding: "2.5rem" }}>
            {error && (
              <div style={{ padding: "0.875rem", background: "#fef2f2", color: "#b91c1c", borderRadius: "var(--radius-md)", fontSize: "0.875rem", marginBottom: "1.5rem", border: "1px solid #fecaca" }}>{error}</div>
            )}
            {success && (
              <div style={{ padding: "0.875rem", background: "#f0fdf4", color: "#166534", borderRadius: "var(--radius-md)", fontSize: "0.875rem", marginBottom: "1.5rem", border: "1px solid #bbf7d0" }}>
                {success}{" "}<Link to="/login" style={{ fontWeight: 600, textDecoration: "underline", color: "var(--clay)" }}>Sign in →</Link>
              </div>
            )}

            {/* Profile picture */}
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginBottom: "1.75rem", padding: "1rem", background: "var(--sand)", borderRadius: "var(--radius-md)", border: "1.5px dashed var(--sand-dark)" }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div style={{ width: "68px", height: "68px", borderRadius: "50%", background: "var(--clay-pale)", border: "2px solid var(--clay-light)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span style={{ fontSize: "1.75rem" }}>👤</span>
                  )}
                </div>
                <input type="file" accept="image/*" onChange={handleImageChange} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} title="Upload profile picture" />
              </div>
              <div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: "var(--ink)", fontSize: "0.875rem", marginBottom: "0.15rem" }}>Profile Picture</p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.78rem", color: "var(--ink-light)", fontWeight: 300 }}>Click avatar to upload (optional)</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem" }}>
              {fields.map(({ name, label, type, placeholder, required }) => (
                <div key={name}>
                  <label style={labelStyle}>{label}</label>
                  <input
                    type={type} name={name} value={formData[name]} onChange={handleChange}
                    placeholder={placeholder} required={required}
                    style={inputStyle(name)}
                    onFocus={() => setFocused(name)} onBlur={() => setFocused(null)}
                  />
                </div>
              ))}

              <div style={{ gridColumn: "1 / -1", marginTop: "0.5rem" }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ width: "100%", padding: "0.9rem", background: loading ? "var(--clay-light)" : "var(--clay)", color: "var(--white)", border: "none", borderRadius: "var(--radius-md)", fontFamily: "'DM Sans', sans-serif", fontSize: "1rem", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", letterSpacing: "0.01em" }}
                  onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(200,96,42,0.3)"; } }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = loading ? "var(--clay-light)" : "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  {loading ? (
                    <><div style={{ width: "18px", height: "18px", border: "2px solid rgba(255,253,249,0.4)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Creating Account…</>
                  ) : "✈️ Create Account"}
                </button>
              </div>
            </form>

            <div style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.875rem", color: "var(--ink-light)", fontFamily: "'DM Sans', sans-serif" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ fontWeight: 600, color: "var(--clay)" }}>Sign in →</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right Branding Panel */}
      <div
        className="auth-brand-panel"
        style={{
          flex: 1,
          display: "none",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(160deg, #8b3a1a 0%, #c8602a 60%, #d4875a 100%)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.07) 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <div style={{ position: "absolute", inset: 0, padding: "3.5rem", display: "flex", flexDirection: "column", justifyContent: "center", zIndex: 1 }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(2rem,3.5vw,3rem)", fontWeight: 900, color: "white", lineHeight: 1.15, marginBottom: "1.25rem" }}>
            Join the<br />
            <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.75)" }}>community.</em>
          </h2>
          <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.65)", maxWidth: "340px", fontFamily: "'DM Sans', sans-serif", fontWeight: 300, lineHeight: 1.7 }}>
            Start planning your dream vacations with powerful tools and insights from fellow travelers.
          </p>

          <div style={{ marginTop: "3rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {[
              { icon: "🗺️", text: "Plan detailed day-by-day itineraries" },
              { icon: "🌐", text: "Share trips with a global community" },
              { icon: "📅", text: "Smart calendar & packing tools" },
            ].map(({ icon, text }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
                <span style={{ width: "36px", height: "36px", background: "rgba(255,255,255,0.15)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 }}>{icon}</span>
                <span style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", fontWeight: 300 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin   { to { transform: rotate(360deg); } }
        @media (min-width: 1024px) { .auth-brand-panel { display: block !important; } }
      `}</style>
    </div>
  );
};

export default SignupPage;
