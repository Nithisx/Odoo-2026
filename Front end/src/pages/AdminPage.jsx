import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const ADMIN_API_URL = "http://localhost:3000/api/admin";

function AdminPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [popularCities, setPopularCities] = useState([]);
  const [popularActivities, setPopularActivities] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [tripsFilter, setTripsFilter] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [suggestedPlaceForm, setSuggestedPlaceForm] = useState({
    name: "",
    description: "",
    location: "",
    images: [null],
  });
  const [createPlaceLoading, setCreatePlaceLoading] = useState(false);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchAllData();
    }
  }, [isAdmin]);

  const checkAdminAccess = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3000/api/user/profile/${userId}`
      );
      const data = await response.json();

      if (data.user && data.user.role === "admin") {
        setIsAdmin(true);
        setUserRole("admin");
      } else {
        setIsAdmin(false);
        setUserRole(data.user?.role || "user");
      }
      setLoading(false);
    } catch (error) {
      console.error("Failed to check admin access:", error);
      setIsAdmin(false);
      setLoading(false);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchUsers(),
        fetchTrips(),
        fetchPopularCities(),
        fetchPopularActivities(),
        fetchAnalytics(),
      ]);
    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${ADMIN_API_URL}/users`);
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  const fetchTrips = async () => {
    try {
      const url = `${ADMIN_API_URL}/trips${
        tripsFilter ? `?status=${tripsFilter}` : ""
      }`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setTrips(data.trips);
      }
    } catch (error) {
      console.error("Failed to fetch trips:", error);
    }
  };

  const fetchPopularCities = async () => {
    try {
      const response = await fetch(`${ADMIN_API_URL}/analytics/cities`);
      const data = await response.json();
      if (data.success) {
        setPopularCities(data.cities);
      }
    } catch (error) {
      console.error("Failed to fetch popular cities:", error);
    }
  };

  const fetchPopularActivities = async () => {
    try {
      const response = await fetch(`${ADMIN_API_URL}/analytics/activities`);
      const data = await response.json();
      if (data.success) {
        setPopularActivities(data.activities);
      }
    } catch (error) {
      console.error("Failed to fetch popular activities:", error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`${ADMIN_API_URL}/analytics/overview`);
      const data = await response.json();
      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    }
  };

  const handleCreateSuggestedPlace = async (e) => {
    e.preventDefault();
    setCreatePlaceLoading(true);

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please log in to create suggested places");
      setCreatePlaceLoading(false);
      return;
    }

    try {
      const imagePromises = suggestedPlaceForm.images
        .filter((img) => img !== null)
        .map((file) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        });

      const base64Images = await Promise.all(imagePromises);

      const response = await fetch(`${ADMIN_API_URL}/suggested-place`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: suggestedPlaceForm.name,
          description: suggestedPlaceForm.description,
          location: suggestedPlaceForm.location,
          images: base64Images,
          addedBy: userId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert("Suggested place created successfully!");
        setSuggestedPlaceForm({
          name: "",
          description: "",
          location: "",
          images: [null],
        });
      } else {
        alert(data.message || "Failed to create suggested place");
      }
    } catch (error) {
      console.error("Failed to create suggested place:", error);
      alert("Failed to create suggested place");
    } finally {
      setCreatePlaceLoading(false);
    }
  };

  const handleImageChange = (index, file) => {
    const newImages = [...suggestedPlaceForm.images];
    newImages[index] = file;
    setSuggestedPlaceForm({ ...suggestedPlaceForm, images: newImages });
  };

  const addImageField = () => {
    setSuggestedPlaceForm({
      ...suggestedPlaceForm,
      images: [...suggestedPlaceForm.images, null],
    });
  };

  const removeImageField = (index) => {
    const newImages = suggestedPlaceForm.images.filter((_, i) => i !== index);
    setSuggestedPlaceForm({ ...suggestedPlaceForm, images: newImages });
  };

  const handleDeleteUser = async (userId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This will also delete all their trips and data."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${ADMIN_API_URL}/users/${userId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        fetchUsers();
        alert("User deleted successfully");
      }
    } catch (error) {
      console.error("Failed to delete user:", error);
      alert("Failed to delete user");
    }
  };

  const StatCard = ({ title, value, subtitle, icon, color = "var(--primary-color)" }) => (
    <div className="glass-panel hover-lift" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', transition: 'transform 0.2s', cursor: 'default' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{title}</p>
        <div style={{ padding: '0.75rem', backgroundColor: `${color}20`, borderRadius: '50%', color: color }}>{icon}</div>
      </div>
      <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{value}</p>
      {subtitle && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>{subtitle}</p>}
    </div>
  );

  const BarChart = ({ data, title, xKey, yKey, color = "var(--primary-color)" }) => {
    const maxValue = Math.max(...data.map((item) => item[yKey]), 1);
    const CHART_COLORS = ["#c8602a","#e8a07a","#4a6741","#8b3a1a","#d4875a","#6b8f5e","#f0c8a0","#2d5a27"];
    return (
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>{title}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {data.map((item, index) => {
            const pct = Math.max((item[yKey] / maxValue) * 100, 2);
            const barColor = CHART_COLORS[index % CHART_COLORS.length];
            return (
              <div key={index}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '60%' }}>
                    {item[xKey]}
                  </span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: barColor }}>{item[yKey]}</span>
                </div>
                <div style={{ height: '10px', background: 'var(--border-light)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${barColor}cc, ${barColor})`,
                    borderRadius: '99px',
                    transition: 'width 1.2s cubic-bezier(0.22,1,0.36,1)',
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const DonutChart = ({ data, title, valueKey = "count", labelKey = "_id" }) => {
    const CHART_COLORS = ["#c8602a","#4a6741","#e8a07a","#8b3a1a","#d4875a","#6b8f5e","#2d5a27","#f0c8a0"];
    const total = data.reduce((s, d) => s + (d[valueKey] || 0), 0) || 1;
    const SIZE = 180;
    const R = 72;
    const CX = SIZE / 2;
    const CY = SIZE / 2;

    // Build SVG arc segments
    let cumulativeAngle = -Math.PI / 2; // start at top
    const segments = data.map((item, i) => {
      const fraction = (item[valueKey] || 0) / total;
      const angle = fraction * 2 * Math.PI;
      const x1 = CX + R * Math.cos(cumulativeAngle);
      const y1 = CY + R * Math.sin(cumulativeAngle);
      cumulativeAngle += angle;
      const x2 = CX + R * Math.cos(cumulativeAngle);
      const y2 = CY + R * Math.sin(cumulativeAngle);
      const largeArc = angle > Math.PI ? 1 : 0;
      return {
        d: fraction > 0.001
          ? `M ${CX} ${CY} L ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} Z`
          : null,
        color: CHART_COLORS[i % CHART_COLORS.length],
        label: item[labelKey],
        count: item[valueKey] || 0,
        pct: (fraction * 100).toFixed(1),
      };
    });

    return (
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>{title}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
          {/* SVG Donut */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ filter: 'drop-shadow(0 4px 12px rgba(26,20,16,0.12))' }}>
              {segments.map((seg, i) =>
                seg.d ? (
                  <path
                    key={i}
                    d={seg.d}
                    fill={seg.color}
                    stroke="var(--white)"
                    strokeWidth="2"
                    style={{ transition: 'opacity 0.2s' }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.85'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                  >
                    <title>{seg.label}: {seg.count} ({seg.pct}%)</title>
                  </path>
                ) : null
              )}
              {/* Inner white circle for donut effect */}
              <circle cx={CX} cy={CY} r={R * 0.55} fill="var(--white)" />
              {/* Center label */}
              <text x={CX} y={CY - 6} textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--ink)" fontFamily="Playfair Display, serif">{total}</text>
              <text x={CX} y={CY + 14} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--ink-light)" fontFamily="DM Sans, sans-serif" textTransform="uppercase" letterSpacing="1">TOTAL</text>
            </svg>
          </div>

          {/* Legend */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem', minWidth: '140px' }}>
            {segments.map((seg, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: seg.color, flexShrink: 0 }} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{seg.label}</span>
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: seg.color, flexShrink: 0 }}>{seg.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Thin SVG sparkline for trends
  const SparkLine = ({ data, valueKey = "count", color = "#c8602a" }) => {
    if (!data || data.length < 2) return null;
    const vals = data.map(d => d[valueKey]);
    const min = Math.min(...vals);
    const max = Math.max(...vals) || 1;
    const W = 260, H = 60;
    const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * W},${H - ((v - min) / (max - min || 1)) * (H - 8) - 4}`).join(" ");
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="spkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {vals.map((v, i) => {
          const x = (i / (vals.length - 1)) * W;
          const y = H - ((v - min) / (max - min || 1)) * (H - 8) - 4;
          return <circle key={i} cx={x} cy={y} r="3.5" fill={color} stroke="white" strokeWidth="1.5" />;
        })}
      </svg>
    );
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

  if (!isAdmin) {
    return (
      <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>
        <Navbar />
        <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <div className="glass-panel" style={{ padding: '3rem 2rem' }}>
            <svg style={{ margin: '0 auto 1.5rem', color: '#ef4444' }} width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Access Denied
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              You don't have permission to access the admin dashboard.
            </p>
            <div style={{ display: 'inline-block', padding: '0.5rem 1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>
              Current role: {userRole || "user"} <br/> Required role: admin
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '5rem' }}>
      <Navbar />
      <main className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Admin Dashboard</h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
            Comprehensive analytics and platform management
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="glass-panel" style={{ padding: '0.5rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', overflowX: 'auto' }}>
          {[
            { id: "overview", label: "Overview", icon: "📊" },
            { id: "users", label: "Manage Users", icon: "👥" },
            { id: "cities", label: "Popular Cities", icon: "🏙️" },
            { id: "activities", label: "Popular Activities", icon: "🎯" },
            { id: "places", label: "Manage Places", icon: "📍" },
            { id: "analytics", label: "Analytics", icon: "📈" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.75rem 1.5rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                backgroundColor: activeTab === tab.id ? 'var(--primary-color)' : 'transparent',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                whiteSpace: 'nowrap'
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && analytics && (
          <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Overview Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
              <StatCard
                title="Total Users"
                value={analytics.overview.totalUsers}
                subtitle="Registered users"
                icon={<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-1a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
                color="#3b82f6"
              />
              <StatCard
                title="Total Trips"
                value={analytics.overview.totalTrips}
                subtitle={`${analytics.overview.completedTrips} completed`}
                icon={<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>}
                color="#10b981"
              />
              <StatCard
                title="Active Users"
                value={analytics.overview.activeUsers}
                subtitle="This month"
                icon={<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                color="#8b5cf6"
              />
              <StatCard
                title="Completion Rate"
                value={`${analytics.overview.completionRate}%`}
                subtitle="Trip completion"
                icon={<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                color="#f59e0b"
              />
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
              <DonutChart
                data={analytics.groupSizes}
                title="Group Size Distribution"
                valueKey="count"
                labelKey="_id"
              />
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
                  Budget Analytics
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Budget</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ₹{analytics.budget.totalBudget.toLocaleString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Average Budget</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ₹{analytics.budget.avgBudget.toLocaleString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Average Duration</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {Math.round(analytics.duration.avgDuration)} days
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="animate-slide-up glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                User Management
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {users.length} total users
              </p>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '2px solid var(--border-light)' }}>
                  <tr>
                    <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>User</th>
                    <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</th>
                    <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trips</th>
                    <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Completed</th>
                    <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Joined</th>
                    <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background-color 0.2s' }} className="table-row-hover">
                      <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</td>
                      <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{user.email}</td>
                      <td style={{ padding: '1rem 2rem' }}>
                        <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: 700, borderRadius: '9999px' }}>
                          {user.tripCount}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 2rem' }}>
                        <span style={{ padding: '0.25rem 0.75rem', backgroundColor: '#dcfce7', color: '#166534', fontSize: '0.75rem', fontWeight: 700, borderRadius: '9999px' }}>
                          {user.completedTrips}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 2rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '1rem 2rem' }}>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, padding: '0.5rem', borderRadius: '4px', transition: 'background-color 0.2s' }}
                          className="danger-btn-hover"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "cities" && (
          <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <BarChart
              data={popularCities}
              title="Most Popular Destinations"
              xKey="city"
              yKey="visitCount"
              color="var(--primary-color)"
            />
            <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  City Details
                </h3>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '2px solid var(--border-light)' }}>
                    <tr>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>City</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Visits</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total People</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg Group Size</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Last Visit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {popularCities.map((city, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{city.city}</td>
                        <td style={{ padding: '1rem 2rem' }}>
                          <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: 700, borderRadius: '9999px' }}>
                            {city.visitCount}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{city.totalPeople}</td>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{city.avgPeople}</td>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                          {new Date(city.lastVisit).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "activities" && (
          <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <BarChart
              data={popularActivities}
              title="Most Popular Activities"
              xKey="activity"
              yKey="count"
              color="var(--secondary-color)"
            />
            <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Activity Details
                </h3>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '2px solid var(--border-light)' }}>
                    <tr>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Activity</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Count</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Budget</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg Budget</th>
                      <th style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Locations</th>
                    </tr>
                  </thead>
                  <tbody>
                    {popularActivities.map((activity, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{activity.activity}</td>
                        <td style={{ padding: '1rem 2rem' }}>
                          <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: 700, borderRadius: '9999px' }}>
                            {activity.count}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>₹{activity.totalBudget.toLocaleString()}</td>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>₹{activity.avgBudget.toLocaleString()}</td>
                        <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{activity.uniqueLocations}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "places" && (
          <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Create Suggested Place Form */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
                Create New Suggested Place
              </h3>
              <form onSubmit={handleCreateSuggestedPlace} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                      Place Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={suggestedPlaceForm.name}
                      onChange={(e) =>
                        setSuggestedPlaceForm({
                          ...suggestedPlaceForm,
                          name: e.target.value,
                        })
                      }
                      style={{ width: '100%', padding: '0.75rem 1rem' }}
                      placeholder="Enter place name"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={suggestedPlaceForm.location}
                      onChange={(e) =>
                        setSuggestedPlaceForm({
                          ...suggestedPlaceForm,
                          location: e.target.value,
                        })
                      }
                      style={{ width: '100%', padding: '0.75rem 1rem' }}
                      placeholder="City, Country"
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={suggestedPlaceForm.description}
                    onChange={(e) =>
                      setSuggestedPlaceForm({
                        ...suggestedPlaceForm,
                        description: e.target.value,
                      })
                    }
                    style={{ width: '100%', padding: '0.75rem 1rem', resize: 'vertical' }}
                    placeholder="Describe the place..."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    Images
                  </label>
                  {suggestedPlaceForm.images.map((image, index) => (
                    <div key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageChange(index, e.target.files[0])
                          }
                          style={{ width: '100%', padding: '0.75rem', backgroundColor: 'var(--bg-secondary)', border: '1px dashed var(--border-light)' }}
                        />
                        {image && (
                          <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <img
                              src={URL.createObjectURL(image)}
                              alt="Preview"
                              style={{ height: '80px', width: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}
                            />
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {image.name}
                            </p>
                          </div>
                        )}
                      </div>
                      {suggestedPlaceForm.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeImageField(index)}
                          style={{ padding: '0.5rem 1rem', backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addImageField}
                    className="btn-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                  >
                    + Add Another Image
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button
                    type="submit"
                    disabled={createPlaceLoading}
                    className="btn-primary"
                    style={{ padding: '0.75rem 2rem' }}
                  >
                    {createPlaceLoading ? "Creating..." : "Create Suggested Place"}
                  </button>
                </div>
              </form>
            </div>

            {/* Instructions */}
            <div style={{ padding: '1.5rem', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ color: '#3b82f6', marginTop: '2px' }}>
                  <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e40af', marginBottom: '0.5rem' }}>
                    Admin Instructions
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#1d4ed8', lineHeight: 1.5 }}>
                    Use this form to add new suggested places that will appear
                    on the homepage for all users. Upload high-quality images
                    (JPG, PNG, GIF) and provide detailed descriptions to help
                    users discover amazing destinations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "analytics" && analytics && (
          <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
              {/* User Registration Trends */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  User Registrations
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '1.25rem', fontWeight: 500 }}>Monthly trend</p>
                <div style={{ marginBottom: '1.5rem', overflowX: 'auto' }}>
                  <SparkLine data={analytics.trends.userRegistrations} valueKey="count" color="#3b82f6" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {analytics.trends.userRegistrations.map((trend, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-light)' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {new Date(trend._id.year, trend._id.month - 1).toLocaleDateString("en-US", { year: "numeric", month: "short" })}
                      </span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#3b82f6' }}>
                        {trend.count} users
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trip Creation Trends */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  Trip Creations
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '1.25rem', fontWeight: 500 }}>Monthly trend</p>
                <div style={{ marginBottom: '1.5rem', overflowX: 'auto' }}>
                  <SparkLine data={analytics.trends.tripCreations} valueKey="count" color="#c8602a" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {analytics.trends.tripCreations.map((trend, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-light)' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {new Date(trend._id.year, trend._id.month - 1).toLocaleDateString("en-US", { year: "numeric", month: "short" })}
                      </span>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#c8602a', display: 'block' }}>
                          {trend.count} trips
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>
                          {trend.totalPeople} people
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Additional Analytics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                  Platform Health
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Itinerary Sections</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{analytics.overview.totalItinerarySections}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Community Messages</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{analytics.overview.totalCommunityMessages}</span>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                  Trip Duration
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Average</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{Math.round(analytics.duration.avgDuration)} days</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Maximum</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{Math.round(analytics.duration.maxDuration)} days</span>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                  Budget Range
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Maximum</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{analytics.budget.maxBudget.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Minimum</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{analytics.budget.minBudget.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <style>{`
        .hover-lift:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-lg);
        }
        .table-row-hover:hover {
          background-color: var(--bg-secondary);
        }
        .danger-btn-hover:hover {
          background-color: #fee2e2;
        }
      `}</style>
    </div>
  );
}

export default AdminPage;
