import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:3000/api/itinerary";

const TripNotes = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [notes, setNotes] = useState("");
  const [packingChecklist, setPackingChecklist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => { if (tripId) fetchTripExtras(); }, [tripId]);

  const fetchTripExtras = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/trip/${tripId}`);
      if (res.ok) {
        const data = await res.json();
        const n = typeof data.notes === "string" ? data.notes : "";
        setNotes(n);
        setCharCount(n.length);
        setPackingChecklist(Array.isArray(data.packingChecklist) ? data.packingChecklist : []);
        setIsDirty(false);
      } else {
        setError("Failed to fetch trip notes");
      }
    } catch {
      setError("Error loading trip notes");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!tripId) return;
    try {
      setSaving(true); setError("");
      const res = await fetch(`${API_BASE_URL}/trip/${tripId}/extras`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, packingChecklist }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.message || "Failed to save notes"); return; }
      setNotes(typeof data.notes === "string" ? data.notes : notes);
      setIsDirty(false);
      setSuccess("Notes saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Error saving notes");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: "var(--sand)", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "calc(100vh - 100px)", gap: "1rem" }}>
          <div style={{ width: "36px", height: "36px", border: "3px solid var(--sand-dark)", borderTopColor: "var(--clay)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
          <p style={{ color: "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}>Loading notes…</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--sand)", minHeight: "100vh", paddingBottom: "5rem" }}>
      <Navbar />

      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
        .tn-textarea:focus { border-color: var(--clay-light) !important; box-shadow: 0 0 0 3px rgba(200,96,42,0.1) !important; }
      `}</style>

      <main style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 2rem 0" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--clay)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
              <span style={{ width: "20px", height: "1.5px", background: "var(--clay)", display: "inline-block" }} />
              Trip Documentation
            </div>
            <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(1.75rem,3.5vw,2.5rem)", fontWeight: 900, color: "var(--ink)", lineHeight: 1.1, marginBottom: "0.35rem" }}>
              📝 Trip Notes
            </h1>
            <p style={{ color: "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 300, fontSize: "0.95rem" }}>
              Keep all your important travel information in one place.
            </p>
          </div>
          <button
            onClick={() => navigate(`/itinerary/${tripId}`)}
            style={{ display: "flex", alignItems: "center", gap: "0.45rem", padding: "0.6rem 1.1rem", background: "var(--white)", border: "1.5px solid var(--sand-dark)", borderRadius: "var(--radius-md)", color: "var(--ink-mid)", fontFamily: "var(--font-body)", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap", flexShrink: 0 }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--clay-light)"; e.currentTarget.style.color = "var(--clay)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--sand-dark)"; e.currentTarget.style.color = "var(--ink-mid)"; }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Itinerary
          </button>
        </div>

        {/* Alerts */}
        {success && (
          <div style={{ padding: "0.875rem 1rem", background: "#f0fdf4", color: "#166534", borderRadius: "var(--radius-md)", marginBottom: "1.25rem", fontWeight: 500, border: "1px solid #bbf7d0", animation: "fadeIn 0.3s", fontFamily: "var(--font-body)", fontSize: "0.9rem" }}>
            ✓ {success}
          </div>
        )}
        {error && (
          <div style={{ padding: "0.875rem 1rem", background: "#fef2f2", color: "#b91c1c", borderRadius: "var(--radius-md)", marginBottom: "1.25rem", fontWeight: 500, border: "1px solid #fecaca", animation: "fadeIn 0.3s", fontFamily: "var(--font-body)", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        {/* Note tips */}
        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          {[
            { icon: "✈️", text: "Flight details" },
            { icon: "🏨", text: "Hotel bookings" },
            { icon: "💳", text: "Budget tracking" },
            { icon: "📋", text: "Important contacts" },
          ].map(({ icon, text }) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.35rem 0.75rem", background: "var(--clay-pale)", borderRadius: "6px", border: "1px solid var(--clay-light)" }}>
              <span style={{ fontSize: "0.8rem" }}>{icon}</span>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--clay)", fontFamily: "var(--font-body)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{text}</span>
            </div>
          ))}
        </div>

        {/* Notes card */}
        <div style={{ background: "var(--white)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--sand-dark)", boxShadow: "var(--shadow-md)", overflow: "hidden" }}>
          {/* Card header */}
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1.5px solid var(--sand-dark)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--sand)" }}>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1.1rem", fontWeight: 700, color: "var(--ink)" }}>
              General Notes
            </h2>
            <span style={{ fontSize: "0.78rem", color: charCount > 4500 ? "#b91c1c" : "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 500 }}>
              {charCount} / 5000
            </span>
          </div>

          {/* Textarea */}
          <div style={{ position: "relative" }}>
            <textarea
              className="tn-textarea"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setCharCount(e.target.value.length);
                setIsDirty(true);
              }}
              rows={18}
              maxLength={5000}
              placeholder="Add any important notes for this trip…&#10;&#10;E.g.&#10;• Flight BA123 — departs at 10:00 AM&#10;• Hotel check-in: 3 PM, bring ID&#10;• Emergency contact: +1 234 567 8900"
              style={{
                width: "100%",
                padding: "1.5rem",
                fontSize: "0.95rem",
                resize: "vertical",
                border: "none",
                outline: "none",
                fontFamily: "var(--font-body)",
                lineHeight: 1.75,
                color: "var(--ink)",
                background: "var(--white)",
                minHeight: "320px",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
            />
          </div>

          {/* Card footer */}
          <div style={{ padding: "1.25rem 1.5rem", borderTop: "1.5px solid var(--sand-dark)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--sand)", flexWrap: "wrap", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {isDirty && (
                <span style={{ fontSize: "0.78rem", color: "var(--clay)", fontFamily: "var(--font-body)", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--clay)", display: "inline-block" }} />
                  Unsaved changes
                </span>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={!isDirty || saving}
              style={{ background: !isDirty || saving ? "var(--clay-light)" : "var(--clay)", color: "var(--white)", border: "none", padding: "0.8rem 1.75rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600, cursor: !isDirty || saving ? "not-allowed" : "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "0.5rem" }}
              onMouseEnter={(e) => { if (isDirty && !saving) { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(200,96,42,0.3)"; } }}
              onMouseLeave={(e) => { e.currentTarget.style.background = !isDirty || saving ? "var(--clay-light)" : "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              {saving ? (
                <><div style={{ width: "16px", height: "16px", border: "2px solid rgba(255,253,249,0.4)", borderTopColor: "var(--white)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Saving…</>
              ) : "Save Notes"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TripNotes;
