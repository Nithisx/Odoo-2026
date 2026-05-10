import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const CALENDAR_API_URL = "http://localhost:3000/api/calendar";

function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCalendarData();
    fetchUpcomingTrips();
  }, [currentDate]);

  const fetchCalendarData = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      const response = await fetch(
        `${CALENDAR_API_URL}/user/${userId}?year=${year}&month=${month}`
      );
      const data = await response.json();

      if (data.success) {
        setCalendarEvents(data.events);
      }
    } catch (error) {
      console.error("Failed to fetch calendar data:", error);
      setError("Failed to load calendar data");
    }
  };

  const fetchUpcomingTrips = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const response = await fetch(
        `${CALENDAR_API_URL}/user/${userId}/upcoming`
      );
      const data = await response.json();

      if (data.success) {
        setUpcomingTrips(data.trips);
      }
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch upcoming trips:", error);
      setLoading(false);
    }
  };

  // Calendar utility functions
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDate = (date) => {
    return date.toISOString().split("T")[0];
  };

  const getEventsForDate = (date) => {
    const dateString = formatDate(date);
    return calendarEvents.filter((event) => {
      const startDate = event.startDate;
      const endDate = event.endDate;
      return dateString >= startDate && dateString <= endDate;
    });
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day
      );
      const events = getEventsForDate(date);
      const isToday = formatDate(date) === formatDate(new Date());

      days.push(
        <div
          key={day}
          className={`calendar-day ${isToday ? "today" : ""} ${
            events.length > 0 ? "has-events" : ""
          }`}
        >
          <div className="day-number">{day}</div>
          {events.length > 0 && (
            <div className="events">
              {events.map((event, index) => (
                <div
                  key={`${event.id}-${index}`}
                  className={`event ${
                    event.isMultiDay ? "multi-day" : "single-day"
                  }`}
                  title={`${event.title} (${event.numberOfPeople} people)`}
                >
                  <span className="event-title">{event.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return days;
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

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '5rem' }}>
      <Navbar />
      <main className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '2rem' }}>
          {/* Calendar Section */}
          <div style={{ flex: '1 1 60%' }}>
            <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Calendar Header */}
              <div style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button
                  onClick={() => navigateMonth(-1)}
                  style={{ color: 'white', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: 'var(--radius-md)', padding: '0.5rem', cursor: 'pointer', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </h2>
                <button
                  onClick={() => navigateMonth(1)}
                  style={{ color: 'white', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: 'var(--radius-md)', padding: '0.5rem', cursor: 'pointer', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                </button>
              </div>

              {/* Days of Week Header */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-light)' }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', backgroundColor: 'var(--bg-primary)' }}>
                {renderCalendarDays()}
              </div>
            </div>

            {/* Legend */}
            <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '1.5rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Legend</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '16px', height: '16px', backgroundColor: 'var(--primary-color)', borderRadius: '4px' }}></div>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Single Day Trip</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '16px', height: '16px', backgroundColor: 'var(--secondary-color)', borderRadius: '4px' }}></div>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Multi-Day Trip</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '16px', height: '16px', backgroundColor: 'var(--primary-light)', border: '2px solid var(--primary-color)', borderRadius: '4px' }}></div>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Today</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ flex: '1 1 30%', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Upcoming Trips */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
                Upcoming Trips
              </h3>
              {upcomingTrips.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <svg style={{ margin: '0 auto 1rem', color: 'var(--text-tertiary)' }} width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    No upcoming trips in the next 30 days
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {upcomingTrips.map((trip) => (
                    <div key={trip._id} style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', transition: 'transform 0.2s', cursor: 'pointer' }} className="hover-lift">
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                        {trip.placeName}
                      </h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', fontWeight: 500 }}>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>
                        {trip.numberOfPeople} travelers
                      </p>
                      {trip.description && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {trip.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
                This Month
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Trips</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {calendarEvents.length}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Multi-day Trips</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary-color)' }}>
                    {calendarEvents.filter((event) => event.isMultiDay).length}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Single-day Trips</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-color)' }}>
                    {calendarEvents.filter((event) => !event.isMultiDay).length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)' }}>
            <p style={{ color: '#b91c1c', fontSize: '0.875rem', fontWeight: 600, textAlign: 'center' }}>{error}</p>
          </div>
        )}
      </main>

      <style>{`
        .calendar-day {
          min-height: 120px;
          padding: 0.75rem;
          border-right: 1px solid var(--border-light);
          border-bottom: 1px solid var(--border-light);
          position: relative;
          background-color: var(--bg-primary);
          transition: background-color 0.2s;
        }

        .calendar-day:hover {
          background-color: var(--bg-secondary);
        }

        .calendar-day.empty {
          background-color: var(--bg-tertiary);
          pointer-events: none;
        }

        .calendar-day.today {
          background-color: var(--primary-light);
          border: 2px solid var(--primary-color);
          z-index: 1;
        }

        .calendar-day.has-events {
          background-color: rgba(99, 102, 241, 0.05);
        }

        .day-number {
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          display: inline-block;
          width: 28px;
          height: 28px;
          line-height: 28px;
          text-align: center;
          border-radius: 50%;
        }

        .calendar-day.today .day-number {
          background-color: var(--primary-color);
          color: white;
        }

        .events {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .event {
          font-size: 0.75rem;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          color: white;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
          cursor: pointer;
          transition: transform 0.1s;
        }

        .event:hover {
          transform: scale(1.02);
        }

        .event.single-day {
          background-color: var(--primary-color);
        }

        .event.multi-day {
          background-color: var(--secondary-color);
        }

        .event-title {
          display: block;
        }
        
        .hover-lift:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }
      `}</style>
    </div>
  );
}

export default CalendarPage;
