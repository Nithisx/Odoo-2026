import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:3000/api";

const PlanTrip = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    placeName: "",
    startDate: "",
    endDate: "",
    numberOfPeople: 1,
    description: "",
  });
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        setSuggestionsLoading(true);
        const res = await fetch(`${API_BASE_URL}/suggested-place`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.places || []);
        }
      } catch (err) {
        console.error("Error fetching suggestions:", err);
      } finally {
        setSuggestionsLoading(false);
      }
    };
    fetchSuggestions();
  }, []);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSelectPlace = (placeName) =>
    setFormData((prev) => ({ ...prev, placeName }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId") || "";
      const tripData = {
        startDate: formData.startDate,
        placeName: formData.placeName,
        endDate: formData.endDate,
        numberOfPeople: parseInt(formData.numberOfPeople),
        description: formData.description,
        createdBy: userId,
      };
      const res = await fetch(`${API_BASE_URL}/trip/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tripData),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => navigate("/my-trips"), 2000);
      } else {
        const errorData = await res.json();
        setError(errorData.message || "Failed to create trip. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.875rem 1rem",
    fontSize: "0.95rem",
    border: "1.5px solid var(--sand-dark)",
    borderRadius: "var(--radius-md)",
    background: "var(--white)",
    color: "var(--ink)",
    fontFamily: "var(--font-body)",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };
  const labelStyle = {
    display: "block",
    fontFamily: "var(--font-body)",
    fontWeight: 600,
    fontSize: "0.82rem",
    color: "var(--ink-light)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: "0.5rem",
  };

  return (
    <div style={{ backgroundColor: "var(--sand)", minHeight: "100vh", paddingBottom: "5rem" }}>
      <Navbar />

      <style>{`
        .pt-input:focus { border-color: var(--clay-light) !important; box-shadow: 0 0 0 3px rgba(200,96,42,0.1) !important; }
        .pt-sug-card { transition: all 0.25s; }
        .pt-sug-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(26,20,16,0.1) !important; }
        @keyframes popIn {
          0%   { opacity: 0; transform: scale(0.85); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes progress {
          0%   { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>

      <main style={{ maxWidth: "1000px", margin: "0 auto", padding: "2rem 2rem 0" }}>

        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--clay)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
            <span style={{ width: "20px", height: "1.5px", background: "var(--clay)", display: "inline-block" }} />
            New Adventure
          </div>
          <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(2rem,4vw,2.75rem)", fontWeight: 900, color: "var(--ink)", lineHeight: 1.1, marginBottom: "0.5rem" }}>
            Design Your Next<br />
            <em style={{ fontStyle: "italic", color: "var(--clay)" }}>Adventure</em>
          </h1>
          <p style={{ fontSize: "1rem", color: "var(--ink-light)", fontWeight: 300 }}>
            Fill in the details below to start crafting your perfect itinerary.
          </p>
        </div>

        {error && (
          <div style={{ padding: "1rem 1.5rem", background: "#fef2f2", color: "#b91c1c", borderRadius: "var(--radius-md)", border: "1px solid #fecaca", fontWeight: 500, marginBottom: "2rem", fontSize: "0.95rem" }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ background: "var(--white)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--sand-dark)", boxShadow: "var(--shadow-md)", padding: "2.5rem", marginBottom: "2rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", fontWeight: 700, color: "var(--ink)", marginBottom: "2rem", paddingBottom: "1rem", borderBottom: "2px solid var(--clay-pale)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            🗺️ Trip Details
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem" }}>
            {/* Destination */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Destination</label>
              <div style={{ position: "relative" }}>
                <input className="pt-input" type="text" name="placeName" value={formData.placeName} onChange={handleChange} placeholder="E.g., Paris, Bali, New York…" style={{ ...inputStyle, paddingLeft: "2.75rem" }} required />
                <svg style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "var(--clay-light)" }} width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
              </div>
            </div>

            {/* Start Date */}
            <div>
              <label style={labelStyle}>Start Date</label>
              <input className="pt-input" type="date" name="startDate" value={formData.startDate} onChange={handleChange} style={inputStyle} required />
            </div>

            {/* End Date */}
            <div>
              <label style={labelStyle}>End Date</label>
              <input className="pt-input" type="date" name="endDate" value={formData.endDate} onChange={handleChange} style={inputStyle} required />
            </div>

            {/* Number of People */}
            <div>
              <label style={labelStyle}>Number of Travelers</label>
              <div style={{ position: "relative" }}>
                <input className="pt-input" type="number" name="numberOfPeople" value={formData.numberOfPeople} onChange={handleChange} min="1" style={{ ...inputStyle, paddingLeft: "2.75rem" }} required />
                <svg style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "var(--clay-light)" }} width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
            </div>

            {/* Description */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Trip Description / Goals (Optional)</label>
              <textarea className="pt-input" name="description" value={formData.description} onChange={handleChange} placeholder="What's the vibe? E.g., Relaxing beach vacation, fast-paced city exploration…" rows="3" style={{ ...inputStyle, resize: "vertical" }} />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "2.5rem" }}>
            <button type="button" onClick={() => navigate(-1)} style={{ background: "var(--white)", border: "1.5px solid var(--sand-dark)", color: "var(--ink-mid)", padding: "0.8rem 1.5rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--clay-light)"; e.currentTarget.style.color = "var(--clay)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--sand-dark)"; e.currentTarget.style.color = "var(--ink-mid)"; }}
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ background: loading ? "var(--clay-light)" : "var(--clay)", color: "var(--white)", border: "none", padding: "0.8rem 2rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.95rem", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "0.5rem" }}
              onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(200,96,42,0.3)"; } }}
              onMouseLeave={(e) => { e.currentTarget.style.background = loading ? "var(--clay-light)" : "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              {loading ? (
                <><div style={{ width: "16px", height: "16px", border: "2px solid rgba(255,253,249,0.4)", borderTopColor: "var(--white)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Creating…</>
              ) : (
                <> ✈️ Create Trip</>
              )}
            </button>
          </div>
        </form>

        {/* Suggestions */}
        <section style={{ background: "var(--white)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--sand-dark)", boxShadow: "var(--shadow-md)", padding: "2.5rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", fontWeight: 700, color: "var(--ink)", marginBottom: "1.75rem", paddingBottom: "1rem", borderBottom: "2px solid var(--clay-pale)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            ✨ Need Inspiration?
          </h2>

          {suggestionsLoading ? (
            <div style={{ textAlign: "center", padding: "3rem 0" }}>
              <div style={{ width: "36px", height: "36px", border: "3px solid var(--sand-dark)", borderTopColor: "var(--clay)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto" }} />
            </div>
          ) : suggestions.length === 0 ? (
            <p style={{ textAlign: "center", padding: "2rem", color: "var(--ink-light)", fontWeight: 300 }}>No suggestions available at the moment.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "1.25rem" }}>
              {suggestions.map((place) => (
                <div
                  key={place._id}
                  className="pt-sug-card"
                  onClick={() => handleSelectPlace(place.name)}
                  style={{
                    borderRadius: "var(--radius-md)",
                    overflow: "hidden",
                    cursor: "pointer",
                    background: "var(--white)",
                    border: formData.placeName === place.name
                      ? "2px solid var(--clay)"
                      : "1.5px solid var(--sand-dark)",
                    boxShadow: formData.placeName === place.name
                      ? "0 0 0 3px rgba(200,96,42,0.15)"
                      : "var(--shadow-sm)",
                    transition: "all 0.25s",
                  }}
                >
                  <div style={{ height: "115px", background: "var(--sand-dark)", position: "relative", overflow: "hidden" }}>
                    {place.images && place.images.length > 0 ? (
                      <img src={place.images[0]} alt={place.name} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s" }} />
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--clay-light)", fontSize: "2rem" }}>🏝️</div>
                    )}
                    {formData.placeName === place.name && (
                      <div style={{ position: "absolute", top: "0.5rem", right: "0.5rem", background: "var(--clay)", color: "white", borderRadius: "50%", width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                      </div>
                    )}
                  </div>
                  <div style={{ padding: "0.875rem 1rem" }}>
                    <p style={{ fontFamily: "var(--font-heading)", fontWeight: 700, color: "var(--ink)", fontSize: "0.95rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: "0.2rem" }}>{place.name}</p>
                    <p style={{ fontSize: "0.78rem", color: "var(--ink-light)", fontWeight: 300 }}>{place.location}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Success Modal */}
      {success && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(26,20,16,0.45)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "var(--white)", borderRadius: "var(--radius-xl)", padding: "3rem 2.5rem", maxWidth: "400px", width: "90%", textAlign: "center", animation: "popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)", boxShadow: "0 24px 48px rgba(26,20,16,0.3)" }}>
            <div style={{ width: "80px", height: "80px", background: "var(--clay-pale)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem", fontSize: "2.5rem" }}>
              ✈️
            </div>
            <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.6rem", fontWeight: 700, color: "var(--ink)", marginBottom: "0.5rem" }}>Trip Created!</h3>
            <p style={{ color: "var(--ink-light)", marginBottom: "1.75rem", fontWeight: 300, lineHeight: 1.6 }}>
              Your adventure to <strong style={{ color: "var(--clay)", fontFamily: "var(--font-heading)" }}>{formData.placeName}</strong> is ready to be planned.
            </p>
            <div style={{ height: "5px", background: "var(--sand-dark)", borderRadius: "3px", overflow: "hidden" }}>
              <div style={{ height: "100%", background: "var(--clay)", width: "100%", animation: "progress 2s linear" }} />
            </div>
            <p style={{ fontSize: "0.78rem", color: "var(--ink-light)", marginTop: "0.75rem", fontWeight: 300 }}>Taking you to your trips…</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanTrip;
