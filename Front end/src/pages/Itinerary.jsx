import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:3000/api/itinerary";

const Itinerary = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [itinerarySummary, setItinerarySummary] = useState(null);

  // Form state for new section
  const [newSection, setNewSection] = useState({
    section: 1,
    startDate: "",
    endDate: "",
    budget: "",
    place: "",
    activities: "",
    info: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (tripId) {
      fetchItinerary();
    }
  }, [tripId]);

  const fetchItinerary = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/trip/${tripId}`);
      if (res.ok) {
        const data = await res.json();
        setSections(data.sections || []);
        setItinerarySummary({
          totalBudget: data.totalBudget,
          totalPlaces: data.totalPlaces,
          totalActivities: data.totalActivities,
          daysCovered: data.daysCovered,
        });

      } else {
        setError("Failed to fetch itinerary");
      }
    } catch (err) {
      setError("Error loading itinerary");
    } finally {
      setLoading(false);
    }
  };



  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewSection((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddSection = async () => {
    if (!newSection.place || !newSection.startDate || !newSection.endDate) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      setSaving(true);
      setError("");

      // Convert activities string to array
      const activitiesArray = newSection.activities
        .split(",")
        .map((activity) => activity.trim())
        .filter((activity) => activity.length > 0);

      const sectionToAdd = {
        section: sections.length + 1,
        startDate: newSection.startDate,
        endDate: newSection.endDate,
        budget: parseInt(newSection.budget) || 0,
        place: newSection.place,
        activities: activitiesArray,
        info: newSection.info,
      };

      // Send all sections including the new one
      const updatedSections = [...sections, sectionToAdd];

      const res = await fetch(`${API_BASE_URL}/create/${tripId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSections),
      });

      if (res.ok) {
        setSuccess("Section added successfully!");
        setNewSection({
          section: 1,
          startDate: "",
          endDate: "",
          budget: "",
          place: "",
          activities: "",
          info: "",
        });
        setShowAddForm(false);
        fetchItinerary(); // Refresh the data
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const errorData = await res.json();
        setError(errorData.message || "Failed to add section");
      }
    } catch (err) {
      setError("Error adding section");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '5rem' }}>
        <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1000px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                Trip <span className="gradient-text">Itinerary</span>
              </h1>
              <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                Plan and organize your trip activities
              </p>
            </div>
            <button
              onClick={() => navigate("/my-trips")}
              className="btn-secondary"
              style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
              Back to My Trips
            </button>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div style={{ padding: '1rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontWeight: 500, animation: 'fadeIn 0.3s' }}>
              {success}
            </div>
          )}
          {error && (
            <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontWeight: 500, animation: 'fadeIn 0.3s' }}>
              {error}
            </div>
          )}

          {/* Summary Card */}
          {itinerarySummary && (
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
                Itinerary Summary
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem' }}>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '0.25rem' }}>
                    ₹{itinerarySummary.totalBudget?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Budget</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '0.25rem' }}>
                    {itinerarySummary.totalPlaces}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Places</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '0.25rem' }}>
                    {itinerarySummary.totalActivities}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Activities</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '0.25rem' }}>
                    {itinerarySummary.daysCovered}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Days Covered</div>
                </div>
              </div>
            </div>
          )}

          {/* Trip Tools Navigation */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem', color: 'var(--primary-color)' }}>
                <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Trip Notes</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', flex: 1 }}>Keep all your important travel information, flight details, and random thoughts in one place.</p>
              <button onClick={() => navigate(`/trip-notes/${tripId}`)} className="btn-secondary" style={{ width: '100%' }}>
                Open Notes
              </button>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem', color: 'var(--primary-color)' }}>
                <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Packing Checklist</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', flex: 1 }}>Never forget an essential item. Create and manage your packing list for this trip.</p>
              <button onClick={() => navigate(`/packing-checklist/${tripId}`)} className="btn-secondary" style={{ width: '100%' }}>
                Open Checklist
              </button>
            </div>
          </div>

          {/* Add Section Button */}
          {!showAddForm && (
            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-primary"
                style={{ padding: '0.875rem 2rem', fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', borderRadius: '9999px' }}
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                Add New Section
              </button>
            </div>
          )}

          {/* Add Section Form */}
          {showAddForm && (
            <div className="glass-panel animate-slide-up" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Add New Section
                </h3>
                <button onClick={() => setShowAddForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '0.5rem' }}>
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Place <span style={{ color: '#ef4444' }}>*</span></label>
                  <input type="text" name="place" value={newSection.place} onChange={handleInputChange} placeholder="e.g., Paris Tower" style={{ width: '100%', padding: '0.875rem 1rem' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Start Date <span style={{ color: '#ef4444' }}>*</span></label>
                  <input type="date" name="startDate" value={newSection.startDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem 1rem' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>End Date <span style={{ color: '#ef4444' }}>*</span></label>
                  <input type="date" name="endDate" value={newSection.endDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.875rem 1rem' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Budget (₹)</label>
                  <input type="number" name="budget" value={newSection.budget} onChange={handleInputChange} placeholder="1000" style={{ width: '100%', padding: '0.875rem 1rem' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Activities</label>
                  <input type="text" name="activities" value={newSection.activities} onChange={handleInputChange} placeholder="boating, lunch, sightseeing" style={{ width: '100%', padding: '0.875rem 1rem' }} />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>Separate multiple activities with commas</p>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Additional Information</label>
                  <textarea name="info" value={newSection.info} onChange={handleInputChange} placeholder="Any special notes or information..." rows="3" style={{ width: '100%', padding: '1rem', resize: 'vertical' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
                <button onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleAddSection} disabled={saving} className="btn-primary" style={{ padding: '0.75rem 2rem' }}>
                  {saving ? "Adding..." : "Add Section"}
                </button>
              </div>
            </div>
          )}

          {/* Existing Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {sections.length === 0 && !showAddForm ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                <svg style={{ margin: '0 auto 1rem', color: 'var(--text-tertiary)' }} width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No itinerary sections yet</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Start planning your trip by adding your first section!</p>
              </div>
            ) : (
              sections.map((section, index) => (
                <div key={index} className="glass-panel section-card" style={{ padding: '2rem', borderLeft: '4px solid var(--primary-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{section.place}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          {formatDate(section.startDate)} - {formatDate(section.endDate)}
                        </div>
                        {section.budget > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--primary-color)' }}>
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" /></svg>
                            ₹{section.budget.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--primary-color)', color: 'white' }}>
                      Section {section.section}
                    </span>
                  </div>

                  {section.activities && section.activities.length > 0 && (
                    <div style={{ marginBottom: section.info ? '1.5rem' : '0' }}>
                      <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Activities</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {section.activities.map((activity, i) => (
                          <span key={i} style={{ padding: '0.375rem 0.875rem', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.875rem', borderRadius: '9999px', border: '1px solid var(--border-light)', fontWeight: 500 }}>
                            {activity}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {section.info && (
                    <div style={{ backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
                      <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Additional Information</h4>
                      <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>{section.info}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <style>{`
        .section-card { transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .section-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
      `}</style>
    </>
  );
};

export default Itinerary;
