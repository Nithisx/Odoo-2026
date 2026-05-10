import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:3000/api/itinerary";

const PackingChecklist = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState("");
  const [newItem, setNewItem] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => { if (tripId) fetchTripExtras(); }, [tripId]);

  const fetchTripExtras = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/trip/${tripId}`);
      if (res.ok) {
        const data = await res.json();
        setNotes(typeof data.notes === "string" ? data.notes : "");
        setItems(Array.isArray(data.packingChecklist) ? data.packingChecklist : []);
        setIsDirty(false);
      } else {
        setError("Failed to fetch packing checklist");
      }
    } catch {
      setError("Error loading packing checklist");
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
        body: JSON.stringify({ notes, packingChecklist: items }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.message || "Failed to save checklist"); return; }
      setItems(Array.isArray(data.packingChecklist) ? data.packingChecklist : items);
      setIsDirty(false);
      setSuccess("Checklist saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Error saving checklist");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (index) => {
    setItems((prev) => prev.map((item, i) => i === index ? { ...item, packed: !item.packed } : item));
    setIsDirty(true);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const itemText = newItem.trim();
    if (!itemText) return;
    setItems([...items, { item: itemText, packed: false }]);
    setNewItem(""); setIsDirty(true);
  };

  const handleDelete = (index) => {
    setItems(items.filter((_, i) => i !== index));
    setIsDirty(true);
  };

  const packedCount = items.filter((i) => i.packed).length;
  const progress = items.length > 0 ? Math.round((packedCount / items.length) * 100) : 0;

  if (loading) {
    return (
      <div style={{ backgroundColor: "var(--sand)", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "calc(100vh - 100px)", gap: "1rem" }}>
          <div style={{ width: "36px", height: "36px", border: "3px solid var(--sand-dark)", borderTopColor: "var(--clay)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
          <p style={{ color: "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}>Loading checklist…</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--sand)", minHeight: "100vh", paddingBottom: "5rem" }}>
      <Navbar />

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .pc-item { transition: all 0.2s; }
        .pc-item:hover { box-shadow: var(--shadow-md) !important; transform: translateX(3px); }
        .pc-del-btn { opacity: 0.4; transition: opacity 0.2s, color 0.2s; }
        .pc-item:hover .pc-del-btn { opacity: 1; }
      `}</style>

      <main style={{ maxWidth: "760px", margin: "0 auto", padding: "2rem 2rem 0" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--clay)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
              <span style={{ width: "20px", height: "1.5px", background: "var(--clay)", display: "inline-block" }} />
              Trip Preparation
            </div>
            <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(1.75rem,3.5vw,2.5rem)", fontWeight: 900, color: "var(--ink)", lineHeight: 1.1, marginBottom: "0.35rem" }}>
              🎒 Packing Checklist
            </h1>
            <p style={{ color: "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 300, fontSize: "0.95rem" }}>
              Never forget an essential item for your trip.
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

        {/* Progress bar */}
        {items.length > 0 && (
          <div style={{ background: "var(--white)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--sand-dark)", padding: "1.25rem 1.5rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--ink-mid)", fontFamily: "var(--font-body)" }}>Packed</span>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--clay)", fontFamily: "var(--font-body)" }}>{packedCount} / {items.length}</span>
              </div>
              <div style={{ height: "8px", background: "var(--sand-dark)", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${progress}%`, background: progress === 100 ? "var(--sage)" : "var(--clay)", borderRadius: "4px", transition: "width 0.5s ease" }} />
              </div>
            </div>
            <span style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", fontWeight: 700, color: progress === 100 ? "var(--sage)" : "var(--clay)", minWidth: "48px", textAlign: "right" }}>
              {progress}%
            </span>
          </div>
        )}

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

        {/* Add Item */}
        <form onSubmit={handleAdd} style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <input
            type="text" value={newItem} onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add a new item (e.g. Sunscreen, Adapter…)"
            style={{ flex: 1, padding: "0.75rem 1rem", border: "1.5px solid var(--sand-dark)", borderRadius: "var(--radius-md)", background: "var(--white)", fontFamily: "var(--font-body)", fontSize: "0.95rem", color: "var(--ink)", outline: "none", transition: "border-color 0.2s" }}
            onFocus={(e) => { e.target.style.borderColor = "var(--clay-light)"; e.target.style.boxShadow = "0 0 0 3px rgba(200,96,42,0.1)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--sand-dark)"; e.target.style.boxShadow = "none"; }}
          />
          <button type="submit" style={{ background: "var(--clay)", color: "var(--white)", border: "none", padding: "0.75rem 1.25rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; }}>
            + Add Item
          </button>
        </form>

        {/* Items List */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "2rem" }}>
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 2rem", background: "var(--white)", borderRadius: "var(--radius-lg)", border: "2px dashed var(--sand-dark)", color: "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🎒</div>
              Your checklist is empty. Add some items above!
            </div>
          ) : (
            items.map((entry, index) => (
              <div
                key={index}
                className="pc-item"
                style={{
                  padding: "0.875rem 1.25rem",
                  background: entry.packed ? "var(--sand)" : "var(--white)",
                  borderRadius: "var(--radius-md)",
                  border: `1.5px solid ${entry.packed ? "var(--sage-light)" : "var(--sand-dark)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                }}
              >
                <label style={{ display: "flex", alignItems: "center", gap: "0.875rem", cursor: "pointer", flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(entry.packed)}
                    onChange={() => handleToggle(index)}
                    style={{ width: "18px", height: "18px", accentColor: "var(--clay)", cursor: "pointer", flexShrink: 0 }}
                  />
                  <span style={{ fontFamily: "var(--font-body)", fontSize: "0.95rem", color: entry.packed ? "var(--ink-light)" : "var(--ink)", textDecoration: entry.packed ? "line-through" : "none", transition: "all 0.2s" }}>
                    {entry.item}
                  </span>
                </label>
                {entry.packed && (
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--sage)", background: "var(--sage-light)", padding: "0.2rem 0.55rem", borderRadius: "4px", textTransform: "uppercase", letterSpacing: "0.05em", flexShrink: 0, fontFamily: "var(--font-body)" }}>
                    Packed ✓
                  </span>
                )}
                <button
                  onClick={() => handleDelete(index)}
                  className="pc-del-btn"
                  style={{ background: "transparent", border: "none", cursor: "pointer", color: "#b91c1c", padding: "0.25rem", display: "flex", alignItems: "center", flexShrink: 0 }}
                >
                  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Save Button */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={handleSave}
            disabled={!isDirty || saving}
            style={{ background: !isDirty || saving ? "var(--clay-light)" : "var(--clay)", color: "var(--white)", border: "none", padding: "0.875rem 2rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.95rem", fontWeight: 600, cursor: !isDirty || saving ? "not-allowed" : "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "0.5rem" }}
            onMouseEnter={(e) => { if (isDirty && !saving) { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(200,96,42,0.3)"; } }}
            onMouseLeave={(e) => { e.currentTarget.style.background = !isDirty || saving ? "var(--clay-light)" : "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
          >
            {saving ? (
              <><div style={{ width: "16px", height: "16px", border: "2px solid rgba(255,253,249,0.4)", borderTopColor: "var(--white)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Saving…</>
            ) : "Save Checklist"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default PackingChecklist;
