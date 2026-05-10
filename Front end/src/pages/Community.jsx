import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const COMMUNITY_API_URL = "http://localhost:3000/api/community";
const TRIP_API_URL = "http://localhost:3000/api/trip";
const SUGGESTED_API_URL = "http://localhost:3000/api/suggested-place";

const Community = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userTrips, setUserTrips] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [posting, setPosting] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [placeImages, setPlaceImages] = useState([]);

  useEffect(() => {
    fetchCommunityMessages();
    fetchUserTrips();
    fetch(SUGGESTED_API_URL)
      .then((r) => r.json())
      .then((d) => {
        const imgs = (d.places || []).flatMap((p) => p.images || []).filter(Boolean);
        setPlaceImages(imgs);
      })
      .catch(() => {});
  }, []);

  const fetchCommunityMessages = async () => {
    try {
      const res = await fetch(`${COMMUNITY_API_URL}/fetch`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      setError("Failed to load community messages");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserTrips = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const res = await fetch(`${TRIP_API_URL}/user/${userId}`);
      const data = await res.json();
      setUserTrips(data.trips || []);
    } catch {
      console.error("Failed to fetch user trips");
    }
  };

  const handleAddMessage = async () => {
    if (!selectedTripId) return;

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please log in to share your experience");
      return;
    }

    setPosting(true);
    try {
      const res = await fetch(`${COMMUNITY_API_URL}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, tripId: selectedTripId }),
      });

      if (res.ok) {
        setShowAddModal(false);
        setSelectedTripId("");
        fetchCommunityMessages();
      } else {
        alert("Failed to share your experience");
      }
    } catch {
      alert("Failed to share your experience");
    } finally {
      setPosting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDaysDifference = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Helper colors for avatars
  const avatarColors = [
    'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 100%)',
    'linear-gradient(135deg, #4E65FF 0%, #92EFFD 100%)',
    'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)',
    'linear-gradient(135deg, #FAD961 0%, #F76B1C 100%)',
    'linear-gradient(135deg, #43E97B 0%, #38F9D7 100%)',
  ];

  // Pick a destination image by index (cycles through available images)
  const getCardImage = (idx) => placeImages.length > 0 ? placeImages[idx % placeImages.length] : null;

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '5rem' }}>
      <Navbar />
      
      <div className="container animate-fade-in" style={{ padding: '3rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header Section */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: 1.2 }}>
            Travel <span className="gradient-text">Community</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
            Discover inspiring journeys and share your adventures with fellow travelers
          </p>
        </div>

        {/* Add Experience Button */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: '9999px', boxShadow: 'var(--shadow-glow)' }}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Share Your Experience
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div className="spinner"></div>
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading experiences...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '1.5rem', borderRadius: 'var(--radius-lg)', display: 'inline-block', border: '1px solid #fca5a5' }}>
              <p style={{ fontWeight: 600 }}>{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && messages.length === 0 && (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem 2rem', maxWidth: '600px', margin: '0 auto', borderStyle: 'dashed', borderWidth: '2px' }}>
            <svg style={{ margin: '0 auto 1.5rem', color: 'var(--text-tertiary)' }} width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
              No experiences shared yet
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
              Be the first to inspire others with your travel story
            </p>
          </div>
        )}

        {/* Cards Grid */}
        {!loading && !error && messages.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
            {messages.map((message, idx) => {
              const avatarBg = avatarColors[idx % avatarColors.length];
              
              return (
              <div key={message._id}>
                {/* Compact Card */}
                <div
                  onClick={() => setExpandedCard(expandedCard === message._id ? null : message._id)}
                  className="community-card"
                  style={{ 
                    backgroundColor: 'var(--bg-secondary)', 
                    borderRadius: 'var(--radius-xl)', 
                    overflow: 'hidden', 
                    cursor: 'pointer',
                    border: '1px solid var(--border-light)',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    boxShadow: 'var(--shadow-sm)',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  {/* Card Header with destination photo */}
                  <div style={{ height: '140px', position: 'relative', overflow: 'hidden', background: avatarBg }}>
                    {getCardImage(idx) && (
                      <img
                        src={getCardImage(idx)}
                        alt={message.trip?.placeName}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                      />
                    )}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 100%)' }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '1.25rem' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white', marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                        {message.trip?.placeName}
                      </h3>
                      <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.85rem', fontWeight: 500 }}>
                        {getDaysDifference(message.trip?.startDate, message.trip?.endDate)} days trip
                      </p>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* User Info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                        <span style={{ fontSize: '1rem', fontWeight: 800, color: 'white' }}>
                          {message.userId?.firstName?.charAt(0) || ''}
                          {message.userId?.lastName?.charAt(0) || ''}
                        </span>
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.125rem' }}>
                          {message.userId?.firstName} {message.userId?.lastName}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          @{message.userId?.username}
                        </p>
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                      <div style={{ backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', padding: '0.875rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" />
                          </svg>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Travelers</span>
                        </div>
                        <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {message.trip?.numberOfPeople}
                        </p>
                      </div>
                      <div style={{ backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', padding: '0.875rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                          </svg>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Budget</span>
                        </div>
                        <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          ${(message.totalBudget / 1000).toFixed(1)}k
                        </p>
                      </div>
                    </div>

                    {/* Activities Preview */}
                    {message.sections && message.sections.length > 0 && (
                      <div style={{ marginBottom: '1.5rem', flex: 1 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {message.sections[0]?.activities?.slice(0, 2).map((activity, i) => (
                            <span
                              key={i}
                              style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', fontSize: '0.75rem', borderRadius: '9999px', fontWeight: 600 }}
                            >
                              {activity}
                            </span>
                          ))}
                          {message.sections.length > 1 && (
                            <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontSize: '0.75rem', borderRadius: '9999px', fontWeight: 600 }}>
                              +{message.sections.length - 1} more places
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Date */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border-light)', marginTop: 'auto' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>
                        {formatDate(message.createdAt)}
                      </span>
                      <span className="view-details" style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-color)', transition: 'color 0.2s' }}>
                        View details →
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expanded Details Modal */}
                {expandedCard === message._id && (
                  <div 
                    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000, animation: 'fadeIn 0.3s ease-out' }}
                    onClick={() => setExpandedCard(null)}
                  >
                    <div 
                      className="glass-panel"
                      style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: 0, transform: 'scale(1)', animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Modal Header with destination photo */}
                      <div style={{ position: 'relative', minHeight: '160px', overflow: 'hidden', background: avatarBg }}>
                        {getCardImage(idx) && (
                          <img
                            src={getCardImage(idx)}
                            alt={message.trip?.placeName}
                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                          />
                        )}
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(26,20,16,0.55) 0%, rgba(26,20,16,0.75) 100%)' }} />
                        <div style={{ position: 'relative', zIndex: 1, padding: '2.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1 }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem', textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                              {message.trip?.placeName}
                            </h2>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {formatDate(message.trip?.startDate)} - {formatDate(message.trip?.endDate)}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => setExpandedCard(null)}
                            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: '40px', height: '40px', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s', marginLeft: '1rem', flexShrink: 0 }}
                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                          >
                            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Modal Content */}
                      <div style={{ padding: '2rem' }}>
                        {/* User Info */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>
                              {message.userId?.firstName?.charAt(0) || ''}
                              {message.userId?.lastName?.charAt(0) || ''}
                            </span>
                          </div>
                          <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                              {message.userId?.firstName} {message.userId?.lastName}
                            </h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                              @{message.userId?.username}
                            </p>
                          </div>
                        </div>

                        {/* Trip Stats */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                          <div style={{ backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-xl)', padding: '1.5rem', textAlign: 'center' }}>
                            <svg style={{ color: 'var(--primary-color)', margin: '0 auto 0.5rem' }} width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" />
                            </svg>
                            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                              {message.trip?.numberOfPeople}
                            </p>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Travelers</p>
                          </div>
                          <div style={{ backgroundColor: '#dcfce7', borderRadius: 'var(--radius-xl)', padding: '1.5rem', textAlign: 'center' }}>
                            <svg style={{ color: '#166534', margin: '0 auto 0.5rem' }} width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                            </svg>
                            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: '#14532d', marginBottom: '0.25rem' }}>
                              ${message.totalBudget?.toLocaleString()}
                            </p>
                            <p style={{ fontSize: '0.875rem', color: '#166534', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Budget</p>
                          </div>
                          <div style={{ backgroundColor: '#dbeafe', borderRadius: 'var(--radius-xl)', padding: '1.5rem', textAlign: 'center' }}>
                            <svg style={{ color: '#1e40af', margin: '0 auto 0.5rem' }} width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e3a8a', marginBottom: '0.25rem' }}>
                              {getDaysDifference(message.trip?.startDate, message.trip?.endDate)}
                            </p>
                            <p style={{ fontSize: '0.875rem', color: '#1e40af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Days</p>
                          </div>
                        </div>

                        {/* Description */}
                        {message.trip?.description && (
                          <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>About this trip</h4>
                            <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '1.25rem', borderRadius: 'var(--radius-lg)' }}>
                              <p style={{ color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>
                                {message.trip.description}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Itinerary */}
                        {message.sections && message.sections.length > 0 && (
                          <div>
                            <h4 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                              </span>
                              Itinerary Details
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingLeft: '1rem', borderLeft: '2px solid var(--border-light)' }}>
                              {message.sections.map((section, index) => (
                                <div
                                  key={index}
                                  style={{ backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', border: '1px solid var(--border-light)', position: 'relative' }}
                                >
                                  {/* Timeline dot */}
                                  <div style={{ position: 'absolute', left: '-1.125rem', top: '2rem', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', border: '4px solid var(--bg-primary)' }}></div>
                                  
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', fontWeight: 700, fontSize: '0.8rem' }}>
                                        {index + 1}
                                      </span>
                                      <h5 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                        {section.place}
                                      </h5>
                                    </div>
                                    {section.budget && (
                                      <span style={{ padding: '0.25rem 0.75rem', backgroundColor: '#dcfce7', color: '#166534', fontSize: '0.875rem', fontWeight: 700, borderRadius: '9999px' }}>
                                        ₹{section.budget.toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                  
                                  {section.activities && section.activities.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: section.info ? '1rem' : 0 }}>
                                      {section.activities.map((activity, i) => (
                                        <span
                                          key={i}
                                          style={{ padding: '0.375rem 0.875rem', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontSize: '0.875rem', borderRadius: '9999px', fontWeight: 500 }}
                                        >
                                          {activity}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  
                                  {section.info && (
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0, padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                      {section.info}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Experience Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000, animation: 'fadeIn 0.2s ease-out' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem', transform: 'scale(1)', animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
              Share Your Experience
            </h3>

            {userTrips.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <svg style={{ color: 'var(--text-tertiary)', margin: '0 auto 1rem' }} width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                  You don't have any trips to share yet.
                </p>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                  style={{ width: '100%' }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                    Select a trip to share
                  </label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={selectedTripId}
                      onChange={(e) => setSelectedTripId(e.target.value)}
                      style={{ width: '100%', padding: '1rem', appearance: 'none', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 500, cursor: 'pointer' }}
                    >
                      <option value="">Choose a trip...</option>
                      {userTrips.map((trip) => (
                        <option key={trip._id} value={trip._id}>
                          {trip.placeName} ({formatDate(trip.startDate)})
                        </option>
                      ))}
                    </select>
                    <svg style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-tertiary)' }} width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    disabled={posting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddMessage}
                    disabled={!selectedTripId || posting}
                    className="btn-primary"
                    style={{ flex: 1, opacity: (!selectedTripId || posting) ? 0.5 : 1 }}
                  >
                    {posting ? "Sharing..." : "Share Trip"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      
      <style>{`
        .community-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg) !important; border-color: var(--primary-light) !important; }
        .community-card:hover .view-details { color: var(--secondary-color) !important; }
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.9); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes slideUp { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default Community;