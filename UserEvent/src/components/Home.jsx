import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios'
import Header from "./Header";
import Footer from "./Footer";

const Home = () => {
  const navigate = useNavigate();
  // Check if user has completed registration/login process
  const isAuthenticated = localStorage.getItem('userAuthenticated') === 'true';
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Group events by name and pick the lowest price entry for display
  const groupEventsByName = (list) => {
    const byName = {};
    for (const ev of list) {
      const key = (ev.name || '').trim();
      if (!key) continue;
      if (!byName[key] || (typeof ev.price === 'number' && ev.price < byName[key].price)) {
        byName[key] = ev;
      }
    }
    return Object.values(byName);
  }

  // Resolve image URL: use backend absolute URL when relative, fallback to placeholder
  const resolveImage = (src) => {
    if (!src) return '/art.jpg'
    if (src.startsWith('http')) return src
    return `${API_BASE}${src.startsWith('/') ? '' : '/'}${src}`
  }

  // Normalize event status into one of: active | completed | upcoming
  const normalizeStatus = (e) => {
    const s = String(e.status || '').toLowerCase()
    if (["active", "ongoing", "in-progress"].includes(s)) return 'active'
    if (["completed", "complete", "done"].includes(s)) return 'completed'
    if (["upcoming", "scheduled", "future"].includes(s)) return 'upcoming'
    // Fallback by comparing date/time
    try {
      const eventDate = new Date(`${e.date || ''} ${e.time || ''}`.trim())
      const now = new Date()
      if (!isNaN(eventDate.getTime())) {
        return eventDate > now ? 'upcoming' : 'completed'
      }
    } catch (_) {}
    return 'active'
  }

  const activeEvents = events.filter(ev => normalizeStatus(ev) === 'active')
  const completedEvents = events.filter(ev => normalizeStatus(ev) === 'completed')
  const upcomingEvents = events.filter(ev => normalizeStatus(ev) === 'upcoming')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    axios.get(`${API_BASE}/api/events`)
      .then(res => {
        if (cancelled) return
        const data = Array.isArray(res.data) ? res.data : []
        setEvents(groupEventsByName(data))
      })
      .catch(err => {
        if (cancelled) return
        console.error('Failed to fetch events', err)
        setError(err.response?.data?.message || 'Failed to load events')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [API_BASE])

  const handleEventClick = (eventName) => {
    if (!isAuthenticated) {
      // Store the selected event in localStorage to redirect after login
      localStorage.setItem('selectedEvent', eventName.toLowerCase());
      navigate("/register");
    } else {
      // Navigate to event details page (by event name)
      navigate(`/event/${encodeURIComponent(eventName)}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start py-12 px-4">
        {/* Active Events */}
        <div className="w-full max-w-5xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-black">Active Events</h2>
            {loading && <span className="text-gray-600 text-sm">Loading…</span>}
          </div>
          {error && (
            <div className="mb-4 text-sm text-red-700 border border-red-300 bg-red-50 px-3 py-2 rounded">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {activeEvents.map(ev => (
              <div key={ev.id}
                   className="bg-white border border-black rounded-lg overflow-hidden shadow-md hover:shadow-2xl transition-transform duration-300 ease-out cursor-clickable group will-change-transform hover:-translate-y-1 hover:scale-[1.02] active:scale-95"
                   onClick={() => handleEventClick(ev.name)}
              >
                <img src={resolveImage(ev.imageUrl || ev.image)} alt={ev.name}
                     className="w-full h-44 object-cover transform transition-transform duration-300 ease-out group-hover:scale-110" />
                <div className="p-4">
                  <div className="text-lg font-semibold text-black line-clamp-1">{ev.name}</div>
                  <div className="text-sm text-gray-700 mt-1">{ev.location}</div>
                  <div className="text-sm text-gray-700">{ev.date} {ev.time}</div>
                  <div className="text-sm font-medium text-black mt-2">Starting from ₹{ev.price}</div>
                  {ev.category && (
                    <div className="mt-2 inline-block text-xs px-2 py-1 border border-black rounded">{ev.category}</div>
                  )}
                </div>
              </div>
            ))}
            {!loading && activeEvents.length === 0 && (
              <div className="text-gray-600">No active events.</div>
            )}
          </div>
        </div>

        {/* Completed Events */}
        <div className="w-full max-w-5xl mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-black">Completed Events</h2>
            {loading && <span className="text-gray-600 text-sm">Loading…</span>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {completedEvents.map(ev => (
              <div key={ev.id}
                   className="bg-white border border-black rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-transform duration-300 ease-out cursor-default group hover:-translate-y-0.5 hover:scale-[1.01]"
              >
                <img src={resolveImage(ev.imageUrl || ev.image)} alt={ev.name}
                     className="w-full h-44 object-cover transform transition-transform duration-300 ease-out group-hover:scale-105" />
                <div className="p-4">
                  <div className="text-lg font-semibold text-black line-clamp-1">{ev.name}</div>
                  <div className="text-sm text-gray-700 mt-1">{ev.location}</div>
                  <div className="text-sm text-gray-700">{ev.date} {ev.time}</div>
                  <div className="text-sm font-medium text-black mt-2">Starting from ₹{ev.price}</div>
                  {ev.category && (
                    <div className="mt-2 inline-block text-xs px-2 py-1 border border-black rounded">{ev.category}</div>
                  )}
                </div>
              </div>
            ))}
            {!loading && completedEvents.length === 0 && (
              <div className="text-gray-600">No completed events.</div>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="w-full max-w-5xl mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-black">Upcoming Events</h2>
            {loading && <span className="text-gray-600 text-sm">Loading…</span>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {upcomingEvents.map(ev => (
              <div key={ev.id}
                   className="bg-white border border-black rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-transform duration-300 ease-out cursor-default group hover:-translate-y-0.5 hover:scale-[1.01]"
              >
                <img src={resolveImage(ev.imageUrl || ev.image)} alt={ev.name}
                     className="w-full h-44 object-cover transform transition-transform duration-300 ease-out group-hover:scale-105" />
                <div className="p-4">
                  <div className="text-lg font-semibold text-black line-clamp-1">{ev.name}</div>
                  <div className="text-sm text-gray-700 mt-1">{ev.location}</div>
                  <div className="text-sm text-gray-700">{ev.date} {ev.time}</div>
                  <div className="text-sm font-medium text-black mt-2">Starting from ₹{ev.price}</div>
                  {ev.category && (
                    <div className="mt-2 inline-block text-xs px-2 py-1 border border-black rounded">{ev.category}</div>
                  )}
                </div>
              </div>
            ))}
            {!loading && upcomingEvents.length === 0 && (
              <div className="text-gray-600">No upcoming events.</div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;