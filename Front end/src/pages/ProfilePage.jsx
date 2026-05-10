import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:3000/api/user";

const ProfilePage = () => {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phoneNumber: "",
    city: "",
    country: "",
    profilePic: null,
  });
  const [updateLoading, setUpdateLoading] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setError("User not logged in");
      setLoading(false);
      return;
    }
    fetch(`${API_BASE_URL}/profile/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setUserProfile(data);
        // Initialize edit form with user data
        if (data.user) {
          setEditForm({
            firstName: data.user.firstName || "",
            lastName: data.user.lastName || "",
            username: data.user.username || "",
            email: data.user.email || "",
            phoneNumber: data.user.phoneNumber || "",
            city: data.user.city || "",
            country: data.user.country || "",
            profilePic: null,
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch user profile");
        setLoading(false);
      });
  }, []);

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing && userProfile?.user) {
      // Reset form when starting to edit
      setEditForm({
        firstName: userProfile.user.firstName || "",
        lastName: userProfile.user.lastName || "",
        username: userProfile.user.username || "",
        email: userProfile.user.email || "",
        phoneNumber: userProfile.user.phoneNumber || "",
        city: userProfile.user.city || "",
        country: userProfile.user.country || "",
        profilePic: null,
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select a valid image file (JPG, PNG, GIF)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image file size should be less than 5MB");
        return;
      }

      setEditForm((prev) => ({
        ...prev,
        profilePic: file,
      }));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User not logged in");
      setUpdateLoading(false);
      return;
    }

    try {
      let formDataToSend = { ...editForm };

      // Convert image to base64 if a new image was selected
      if (editForm.profilePic && editForm.profilePic instanceof File) {
        const reader = new FileReader();
        const base64Promise = new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(editForm.profilePic);
        });

        try {
          const base64Image = await base64Promise;
          formDataToSend.profilePic = base64Image;
        } catch (error) {
          console.error("Error converting image to base64:", error);
          alert("Error processing image. Please try again.");
          setUpdateLoading(false);
          return;
        }
      } else {
        // If no new image selected, keep the existing profilePic
        formDataToSend.profilePic = userProfile?.user?.profilePic || "";
      }

      const response = await fetch(`${API_BASE_URL}/update/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formDataToSend),
      });

      const data = await response.json();

      if (data.success || response.ok) {
        // Update the userProfile state with new data
        setUserProfile((prev) => ({
          ...prev,
          user: { ...prev.user, ...formDataToSend },
        }));
        setIsEditing(false);
        alert("Profile updated successfully!");
      } else {
        alert(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile");
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>
        <Navbar />
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 70px)' }}>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>
        <Navbar />
        <div className="container" style={{ padding: '2rem 1.5rem', maxWidth: '800px', margin: '0 auto', marginTop: '2rem' }}>
          <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
            <div style={{ color: '#b91c1c', fontWeight: 600, textAlign: 'center' }}>{error}</div>
          </div>
        </div>
      </div>
    );
  }

  const { user, upcomingTrips = [], pastTrips = [] } = userProfile || {};

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '5rem' }}>
      <Navbar />
      <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1000px', margin: '0 auto' }}>
        {/* Profile Header */}
        <div className="glass-panel" style={{ padding: '3rem 2.5rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: '2rem' }}>
            {/* Profile Picture */}
            <div style={{ flexShrink: 0, margin: '0 auto', position: 'relative' }}>
              {user?.profilePic ? (
                <img
                  src={user.profilePic}
                  alt="Profile"
                  style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--primary-light)', boxShadow: 'var(--shadow-md)' }}
                />
              ) : (
                <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-md)' }}>
                  <span style={{ fontSize: '3.5rem', fontWeight: 800, color: 'white' }}>
                    {user?.firstName?.charAt(0)}
                    {user?.lastName?.charAt(0)}
                  </span>
                </div>
              )}
              {user?.role === "admin" && (
                <div style={{ position: 'absolute', bottom: '5px', right: '5px', backgroundColor: 'var(--primary-color)', color: 'white', fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.75rem', borderRadius: '9999px', border: '2px solid white', boxShadow: 'var(--shadow-sm)' }}>
                  ADMIN
                </div>
              )}
            </div>

            {/* User Info */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              {!isEditing ? (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div>
                      <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem', lineHeight: 1.2 }}>
                        {user?.firstName} {user?.lastName}
                      </h1>
                      <p style={{ fontSize: '1.1rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>@{user?.username}</p>
                    </div>
                    
                    {/* Stats */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                      <div style={{ textAlign: 'center', padding: '0.5rem 1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-color)' }}>
                          {upcomingTrips.length}
                        </div>
                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>Upcoming</div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '0.5rem 1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {pastTrips.length}
                        </div>
                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>Past Trips</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                      <span style={{ color: 'var(--primary-color)' }}>
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                      </span>
                      <span style={{ fontSize: '0.95rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                      <span style={{ color: 'var(--primary-color)' }}>
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                      </span>
                      <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>{user?.phoneNumber || 'Not provided'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                      <span style={{ color: 'var(--primary-color)' }}>
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      </span>
                      <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>{(user?.city && user?.country) ? `${user.city}, ${user.country}` : 'Location not set'}</span>
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                    <button
                      onClick={handleEditToggle}
                      className="btn-secondary"
                      style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      Edit Profile
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUpdateProfile} className="animate-slide-up" style={{ backgroundColor: 'var(--bg-secondary)', padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Edit Profile</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>First Name</label>
                      <input type="text" name="firstName" value={editForm.firstName} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Last Name</label>
                      <input type="text" name="lastName" value={editForm.lastName} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Username</label>
                      <input type="text" name="username" value={editForm.username} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Email</label>
                      <input type="email" name="email" value={editForm.email} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Phone Number</label>
                      <input type="tel" name="phoneNumber" value={editForm.phoneNumber} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>City</label>
                      <input type="text" name="city" value={editForm.city} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Country</label>
                      <input type="text" name="country" value={editForm.country} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem 1rem' }} required />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Profile Picture</label>
                      <input type="file" name="profilePic" onChange={handleImageChange} accept="image/*" style={{ width: '100%', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-primary)' }} />
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.5rem' }}>Upload high-quality images (JPG, PNG, GIF) - Max 5MB</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={handleEditToggle} className="btn-secondary" style={{ padding: '0.75rem 1.5rem' }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={updateLoading} className="btn-primary" style={{ padding: '0.75rem 2rem' }}>
                      {updateLoading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Trips Tabs */}
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Tab Headers */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)' }}>
            <button
              onClick={() => setActiveTab("upcoming")}
              style={{
                flex: 1,
                padding: '1.25rem',
                fontSize: '1rem',
                fontWeight: 700,
                background: 'none',
                border: 'none',
                borderBottom: activeTab === "upcoming" ? '3px solid var(--primary-color)' : '3px solid transparent',
                color: activeTab === "upcoming" ? 'var(--primary-color)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                outline: 'none'
              }}
            >
              Upcoming Trips ({upcomingTrips.length})
            </button>
            <button
              onClick={() => setActiveTab("past")}
              style={{
                flex: 1,
                padding: '1.25rem',
                fontSize: '1rem',
                fontWeight: 700,
                background: 'none',
                border: 'none',
                borderBottom: activeTab === "past" ? '3px solid var(--primary-color)' : '3px solid transparent',
                color: activeTab === "past" ? 'var(--primary-color)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                outline: 'none'
              }}
            >
              Past Trips ({pastTrips.length})
            </button>
          </div>

          {/* Tab Content */}
          <div style={{ padding: '2rem' }}>
            {activeTab === "upcoming" && (
              <div>
                {upcomingTrips.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <svg style={{ color: 'var(--text-tertiary)', margin: '0 auto 1.5rem' }} width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No upcoming trips</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Get started by planning your next adventure!</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {upcomingTrips.map((trip) => (
                      <div key={trip._id} className="trip-card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{trip.placeName}</h3>
                          <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: 700, borderRadius: '9999px' }}>
                            Upcoming
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0A2.5 2.5 0 0021 15c0-1.38-.5-2-1.5-2s-1.5.62-1.5 2c0 .38.1.74.25 1.05M18.75 9.75a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/></svg>
                            {trip.numberOfPeople} travelers
                          </div>
                          {trip.description && (
                            <p style={{ marginTop: '0.5rem', color: 'var(--text-tertiary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {trip.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "past" && (
              <div>
                {pastTrips.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <svg style={{ color: 'var(--text-tertiary)', margin: '0 auto 1.5rem' }} width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No past trips</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Your completed adventures will appear here.</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {pastTrips.map((trip) => (
                      <div key={trip._id} className="trip-card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{trip.placeName}</h3>
                          <span style={{ padding: '0.25rem 0.75rem', backgroundColor: '#e2e8f0', color: '#475569', fontSize: '0.75rem', fontWeight: 700, borderRadius: '9999px' }}>
                            Completed
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0A2.5 2.5 0 0021 15c0-1.38-.5-2-1.5-2s-1.5.62-1.5 2c0 .38.1.74.25 1.05M18.75 9.75a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/></svg>
                            {trip.numberOfPeople} travelers
                          </div>
                          {trip.description && (
                            <p style={{ marginTop: '0.5rem', color: 'var(--text-tertiary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {trip.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .trip-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
      `}</style>
    </div>
  );
};

export default ProfilePage;
