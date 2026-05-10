import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:3000/api/trip";
const SUGGESTED_API_URL = "http://localhost:3000/api/suggested-place";


const MyTrips = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState({
    status: "all",
    minPeople: "",
    maxPeople: "",
    startDate: "",
    endDate: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [placeImages, setPlaceImages] = useState([]);


  const handleTripClick = (tripId) => navigate(`/itinerary/${tripId}`);

  // Fetch place images for card banners
  useEffect(() => {
    fetch(SUGGESTED_API_URL)
      .then((r) => r.json())
      .then((d) => {
        const imgs = (d.places || []).flatMap((p) => p.images || []).filter(Boolean);
        setPlaceImages(imgs);
      })
      .catch(() => {});
  }, []);

  const fetchTrips = async () => {
    setLoading(true);
    setError("");
    const userId = localStorage.getItem("userId");
    if (!userId) { setError("User not logged in"); setLoading(false); return; }

    try {
      let url;
      let queryParams = new URLSearchParams();
      if (searchText.trim()) {
        url = `${API_BASE_URL}/search`;
        queryParams.append("userId", userId);
        queryParams.append("q", searchText.trim());
      } else {
        url = filters.status !== "all"
          ? `${API_BASE_URL}/user/${userId}/${filters.status}`
          : `${API_BASE_URL}/user/${userId}`;
        if (filters.minPeople) queryParams.append("minPeople", filters.minPeople);
        if (filters.maxPeople) queryParams.append("maxPeople", filters.maxPeople);
        if (filters.startDate) queryParams.append("startDate", filters.startDate);
        if (filters.endDate)   queryParams.append("endDate", filters.endDate);
      }
      const finalUrl = queryParams.toString() ? `${url}?${queryParams}` : url;
      const response = await fetch(finalUrl);
      const data = await response.json();
      setTrips(data.trips || []);
    } catch (err) {
      setError("Failed to fetch trips");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => { e.preventDefault(); fetchTrips(); };
  const handleFilterChange = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  const handleClearFilters = () => {
    setFilters({ status: "all", minPeople: "", maxPeople: "", startDate: "", endDate: "" });
    setSearchText("");
  };

  const getTripStatus = (trip) => {
    const now = new Date();
    const start = new Date(trip.startDate);
    const end   = new Date(trip.endDate);
    if (end < now)             return "completed";
    if (start <= now && end >= now) return "ongoing";
    return "upcoming";
  };

  const statusConfig = {
    completed: { label: "Completed", bg: "#f5efe6", color: "#8a7b6f", dot: null },
    ongoing:   { label: "Ongoing",   bg: "#ccdec9", color: "#4a6741", dot: true  },
    upcoming:  { label: "Upcoming",  bg: "#f9ede4", color: "#c8602a", dot: null  },
  };

  const tripAccent = {
    completed: { border: "#ede4d6", gradient: "linear-gradient(135deg, #f5efe6, #ede4d6)" },
    ongoing:   { border: "#ccdec9", gradient: "linear-gradient(135deg, #ccdec9, #f0f6ef)" },
    upcoming:  { border: "#e8a07a", gradient: "linear-gradient(135deg, #f9ede4, #fdf6f1)" },
  };

  useEffect(() => { fetchTrips(); }, [filters]);

  return (
    <div style={{ backgroundColor: "var(--sand)", minHeight: "100vh", paddingBottom: "5rem" }}>
      <Navbar />

      <style>{`
        .mt-trip-card {
          transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
          transform: translateY(0);
        }
        .mt-trip-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(26,20,16,0.14) !important;
        }
        .mt-trip-card:hover .mt-trip-name { color: var(--clay) !important; }
        .mt-trip-card:hover .mt-view-link { color: var(--clay) !important; }
        .mt-view-link svg { transition: transform 0.2s; }
        .mt-trip-card:hover .mt-view-link svg { transform: translateX(4px); }
        .mt-search-wrap { transition: box-shadow 0.3s, border-color 0.3s; }
        .mt-search-wrap.focused {
          box-shadow: 0 8px 40px rgba(200,96,42,0.15);
          border-color: var(--clay-light) !important;
        }
        @keyframes pulse {
          0%  { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(74,103,65,0.6); }
          70% { transform: scale(1);    box-shadow: 0 0 0 6px rgba(74,103,65,0); }
          100%{ transform: scale(0.95); box-shadow: 0 0 0 0 rgba(74,103,65,0); }
        }
      `}</style>

      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "2rem 2rem 0" }}>

        {/* ── Page Header ── */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem", marginBottom: "2.5rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--clay)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
              <span style={{ width: "20px", height: "1.5px", background: "var(--clay)", display: "inline-block" }} />
              Your Adventures
            </div>
            <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 900, color: "var(--ink)", lineHeight: 1.1, marginBottom: "0.4rem" }}>
              My Trips
            </h1>
            <p style={{ fontSize: "1rem", color: "var(--ink-light)", fontWeight: 300 }}>
              Manage and explore all your travel adventures
            </p>
          </div>
          <button
            onClick={() => navigate("/plan-trip")}
            style={{ background: "var(--clay)", color: "var(--white)", border: "none", padding: "0.9rem 1.75rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.95rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", letterSpacing: "0.01em", transition: "all 0.2s", boxShadow: "0 4px 16px rgba(200,96,42,0.25)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
            New Trip
          </button>
        </div>

        {/* ── Search & Filter Bar ── */}
        <div style={{ background: "var(--white)", borderRadius: "var(--radius-lg)", border: "1.5px solid var(--sand-dark)", boxShadow: "var(--shadow-md)", padding: "1.25rem 1.5rem", marginBottom: "2rem", display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
          <form onSubmit={handleSearch} style={{ flex: "1 1 300px", display: "flex", gap: "0.5rem" }}>
            <div
              className={`mt-search-wrap${isFocused ? " focused" : ""}`}
              style={{ flex: 1, display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem 1rem", background: "var(--sand)", borderRadius: "var(--radius-md)", border: "1.5px solid var(--sand-dark)" }}
            >
              <svg width="18" height="18" fill="none" stroke="var(--ink-light)" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search destinations…"
                style={{ border: "none", background: "transparent", outline: "none", fontSize: "0.95rem", color: "var(--ink)", fontFamily: "var(--font-body)", width: "100%", padding: 0 }}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
              />
            </div>
            <button type="submit" style={{ background: "var(--clay)", color: "var(--white)", border: "none", padding: "0.6rem 1.25rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", transition: "background 0.2s, transform 0.15s", whiteSpace: "nowrap" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              Search →
            </button>
          </form>

          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.6rem 1.1rem", borderRadius: "var(--radius-md)", border: "1.5px solid var(--sand-dark)", background: showFilters ? "var(--clay-pale)" : "var(--sand)", color: showFilters ? "var(--clay)" : "var(--ink-mid)", fontFamily: "var(--font-body)", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4h18M7 10h10M11 16h2" /></svg>
              Filters
            </button>
            {(searchText || Object.values(filters).some((v) => v && v !== "all")) && (
              <button onClick={handleClearFilters} style={{ background: "none", border: "none", color: "#b91c1c", fontFamily: "var(--font-body)", fontWeight: 600, cursor: "pointer", fontSize: "0.875rem" }}>
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* ── Filter Panel ── */}
        {showFilters && (
          <div style={{ background: "var(--white)", border: "1.5px solid var(--sand-dark)", borderRadius: "var(--radius-lg)", padding: "1.5rem", marginBottom: "2rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1.25rem", animation: "slideUp 0.3s ease-out" }}>
            {[
              { label: "Trip Status", key: "status", type: "select", options: [["all","All Trips"],["upcoming","Upcoming"],["ongoing","Ongoing"],["completed","Completed"]] },
              { label: "Min People", key: "minPeople", type: "number", placeholder: "1" },
              { label: "Max People", key: "maxPeople", type: "number", placeholder: "10" },
              { label: "Start Date From", key: "startDate", type: "date" },
              { label: "End Date Until", key: "endDate", type: "date" },
            ].map(({ label, key, type, options, placeholder }) => (
              <div key={key}>
                <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "var(--ink-light)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.4rem" }}>{label}</label>
                {type === "select" ? (
                  <select value={filters[key]} onChange={(e) => handleFilterChange(key, e.target.value)} style={{ width: "100%", padding: "0.6rem 0.875rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--sand-dark)", background: "var(--sand)", fontFamily: "var(--font-body)", fontSize: "0.9rem", color: "var(--ink)" }}>
                    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : (
                  <input type={type} value={filters[key]} onChange={(e) => handleFilterChange(key, e.target.value)} placeholder={placeholder} min={type === "number" ? "1" : undefined} style={{ width: "100%", padding: "0.6rem 0.875rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--sand-dark)", background: "var(--sand)", fontFamily: "var(--font-body)", fontSize: "0.9rem" }} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── States ── */}
        {loading && (
          <div style={{ textAlign: "center", padding: "6rem 0" }}>
            <div style={{ width: "36px", height: "36px", border: "3px solid var(--sand-dark)", borderTopColor: "var(--clay)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 1rem" }} />
            <p style={{ color: "var(--ink-light)", fontFamily: "var(--font-body)", fontWeight: 300 }}>Loading your trips…</p>
          </div>
        )}

        {error && !loading && (
          <div style={{ padding: "1rem 1.5rem", background: "#fef2f2", color: "#b91c1c", borderRadius: "var(--radius-md)", border: "1px solid #fecaca", fontWeight: 500, marginBottom: "2rem" }}>
            {error}
          </div>
        )}

        {!loading && !error && trips.length === 0 && (
          <div style={{ textAlign: "center", padding: "5rem 2rem", background: "var(--white)", borderRadius: "var(--radius-xl)", border: "2px dashed var(--sand-dark)" }}>
            <div style={{ width: "72px", height: "72px", background: "var(--sand)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem", fontSize: "2rem" }}>
              🗺️
            </div>
            <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", fontWeight: 700, color: "var(--ink)", marginBottom: "0.5rem" }}>No trips found</h3>
            <p style={{ color: "var(--ink-light)", fontSize: "1rem", fontWeight: 300, marginBottom: "2rem", maxWidth: "380px", margin: "0 auto 2rem", lineHeight: 1.6 }}>
              Your passport is feeling a little lonely. Let's change that!
            </p>
            <button
              onClick={() => navigate("/plan-trip")}
              style={{ background: "var(--clay)", color: "var(--white)", border: "none", padding: "1rem 2rem", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "1rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clay-hover)"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(200,96,42,0.3)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--clay)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              Plan Your First Trip →
            </button>
          </div>
        )}

        {/* ── Trips Grid ── */}
        {!loading && !error && trips.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "2px solid var(--sand-dark)" }}>
              <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", fontWeight: 700, color: "var(--ink)" }}>
                Your Adventures{" "}
                <span style={{ fontFamily: "var(--font-body)", fontSize: "1rem", color: "var(--ink-light)", fontWeight: 500 }}>({trips.length})</span>
              </h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
              {trips.map((trip) => {
                const status = getTripStatus(trip);
                const sc = statusConfig[status];
                const ta = tripAccent[status];

                return (
                  <div
                    key={trip._id}
                    className="mt-trip-card"
                    onClick={() => handleTripClick(trip._id)}
                    style={{
                      background: "var(--white)",
                      borderRadius: "var(--radius-lg)",
                      border: `1px solid var(--sand-dark)`,
                      borderLeft: `4px solid ${ta.border}`,
                      boxShadow: "var(--shadow-sm)",
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                    }}
                  >
                    {/* Card top: real destination photo */}
                    <div style={{ height: "110px", position: "relative", overflow: "hidden", background: ta.gradient }}>
                      {placeImages.length > 0 && (
                        <img
                          src={placeImages[trips.indexOf(trip) % placeImages.length]}
                          alt={trip.placeName}
                          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", transition: "transform 0.5s ease" }}
                        />
                      )}
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(26,20,16,0.18) 0%, rgba(26,20,16,0.52) 100%)" }} />
                      <div style={{ position: "absolute", top: "0.875rem", right: "0.875rem" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", background: sc.bg, color: sc.color, padding: "0.3rem 0.75rem", borderRadius: "var(--radius-sm)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                          {sc.dot && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc.color, animation: "pulse 2s infinite", display: "inline-block" }} />}
                          {sc.label}
                        </span>
                      </div>
                    </div>

                    {/* Card body */}
                    <div style={{ padding: "1.25rem 1.5rem", flex: 1 }}>
                      <h3 className="mt-trip-name" style={{ fontFamily: "var(--font-heading)", fontSize: "1.2rem", fontWeight: 700, color: "var(--ink)", marginBottom: "0.75rem", lineHeight: 1.2, transition: "color 0.2s" }}>
                        {trip.placeName}
                      </h3>

                      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.875rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", color: "var(--ink-mid)", background: "var(--sand)", padding: "0.3rem 0.7rem", borderRadius: "6px" }}>
                          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          {new Date(trip.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", color: "var(--ink-mid)", background: "var(--sand)", padding: "0.3rem 0.7rem", borderRadius: "6px" }}>
                          <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          {trip.numberOfPeople} {trip.numberOfPeople === 1 ? "person" : "people"}
                        </div>
                      </div>

                      {trip.description && (
                        <p style={{ fontSize: "0.875rem", color: "var(--ink-light)", lineHeight: 1.6, fontWeight: 300, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {trip.description}
                        </p>
                      )}
                    </div>

                    {/* Card footer */}
                    <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid var(--sand-dark)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--sand)" }}>
                      <span style={{ fontSize: "0.78rem", color: "var(--ink-light)", fontWeight: 400 }}>
                        Created {new Date(trip.createdAt).toLocaleDateString()}
                      </span>
                      <span className="mt-view-link" style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.875rem", fontWeight: 600, color: "var(--clay)", transition: "color 0.2s" }}>
                        View Itinerary
                        <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTrips;
