import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "./Header";
import Footer from "./Footer";

// Custom Popup Component
const CustomPopup = ({ message, type = "info", isVisible, onClose }) => {
  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      default:
        return "ℹ️";
    }
  };

  const getTitle = () => {
    switch (type) {
      case "success":
        return "Success!";
      case "error":
        return "Error!";
      case "warning":
        return "Warning!";
      default:
        return "Information";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center popup-overlay animate-fadeIn">
      <div className="popup-content popup-info rounded-xl max-w-md w-full mx-4 p-0 relative overflow-hidden animate-popupSlideIn">
        {/* Header */}
        <div className="bg-black p-4 flex items-center">
          <span className="text-2xl mr-3">{getIcon()}</span>
          <h3 className="text-xl font-bold text-white">{getTitle()}</h3>
        </div>
        
        {/* Content */}
        <div className="p-6 text-center">
          <p className="text-gray-800 text-lg mb-6">{message}</p>
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="bg-black text-white px-8 py-3 rounded-lg font-semibold cursor-button transform transition-all duration-200 hover:scale-105 hover:bg-gray-800 hover:shadow-lg"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

const EventDetails = () => {
  const { eventName } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [popup, setPopup] = useState({
    isVisible: false,
    message: "",
    type: "info"
  });
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

  const resolveImage = (src) => {
    if (!src) return '/art.jpg';
    if (typeof src !== 'string') return '/art.jpg';
    if (src.startsWith('http')) return src;
    return `${API_BASE}${src.startsWith('/') ? '' : '/'}${src}`;
  };

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        
        // Get token from localStorage for authentication
        const token = localStorage.getItem('userToken');
        
        // Add authorization header if token exists
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        
        // Fetch all events from the database
        const response = await axios.get(`${API_BASE}/api/events`, { headers });
        
        if (response.data && response.data.length > 0) {
          // Filter events by name (grouped entries may exist with different ticket categories)
          const matchedByName = response.data.filter(e => 
            (e.name || '').trim().toLowerCase() === (eventName || '').trim().toLowerCase()
          );
          
          if (matchedByName.length > 0) {
            // Choose the lowest price variant for display
            const e = matchedByName.reduce((min, cur) => 
              (typeof cur.price === 'number' && cur.price < (min?.price ?? Number.MAX_VALUE)) ? cur : min,
              matchedByName[0]
            );
            // Normalize fields to match UI
            const normalized = {
              id: e.id,
              name: e.name,
              image: resolveImage(e.imageUrl || e.image),
              venue: e.location || e.venue,
              date: e.date,
              time: e.time,
              price: e.price,
              category: e.category,
            };
            setEvent(normalized);
          } else {
            setError(`No events found with name ${eventName}`);
          }
        } else {
          setError("No events found in the database");
        }
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(`Failed to load events. ${err.response?.status === 403 ? 'Authentication required.' : 'Please try again later.'}`);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [eventName]);

  const showPopup = (message, type = "info") => {
    setPopup({
      isVisible: true,
      message,
      type
    });
  };

  const hidePopup = () => {
    setPopup({
      ...popup,
      isVisible: false
    });
  };

  const handleAddToCart = async () => {
    // Require authentication
    const token = localStorage.getItem('userToken');
    if (!token) {
      showPopup("Please login first to add items to cart!", "warning");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }
    try {
      await axios.post(`${API_BASE}/api/cart/items`, { eventId: event.id, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showPopup(`Added 1 ticket for ${event.name} to cart!`, "success");
      // Optional: navigate to cart
      // setTimeout(() => navigate('/cart'), 1200);
    } catch (err) {
      console.error('Failed to add to cart', err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        showPopup('Session expired. Please login again.', 'error');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        showPopup('Failed to add to cart. Please try again.', 'error');
      }
    }
  };

  

  // Normalize features into an array to avoid runtime errors when mapping
  const featuresList = React.useMemo(() => {
    const f = event?.features;
    if (!f) return [];
    if (Array.isArray(f)) return f.filter(Boolean);
    if (typeof f === 'string') {
      try {
        const parsed = JSON.parse(f);
        if (Array.isArray(parsed)) return parsed.filter(Boolean);
      } catch (_) {
        // not JSON, treat as delimited string
      }
      return f
        .split(/[,;\n]+/)
        .map(s => s.trim())
        .filter(Boolean);
    }
    if (typeof f === 'object') {
      try {
        return Object.values(f)
          .flat()
          .map(v => String(v).trim())
          .filter(Boolean);
      } catch (_) {
        return [];
      }
    }
    return [];
  }, [event]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xl font-semibold">Loading Event Details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Event Not Found</h2>
          <p className="text-gray-700 mb-6">{error || "The requested event could not be found."}</p>
          <button 
            onClick={() => navigate("/")}
            className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors"
          >
            Return to Home
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - Event Details */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 space-y-6">
            <h1 className="text-4xl font-extrabold text-black tracking-tight">{event.name}</h1>
            <p className="text-gray-600 text-lg">{event.description}</p>
            
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-2xl font-bold text-black mb-4">Event Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600"><span className="font-medium">Date:</span> {event.date}</p>
                  <p className="text-gray-600"><span className="font-medium">Time:</span> {event.time}</p>
                  <p className="text-gray-600"><span className="font-medium">Venue:</span> {event.venue}</p>
                </div>
                <div>
                  <p className="text-gray-600"><span className="font-medium">Location:</span> {event.location}</p>
                  <p className="text-gray-600"><span className="font-medium">Organizer:</span> {event.organizer}</p>
                  <p className="text-gray-600"><span className="font-medium">Capacity:</span> {event.capacity}</p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-2xl font-bold text-black mb-4">Event Features</h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {featuresList.length > 0 ? (
                  featuresList.map((feature, index) => (
                    <li key={index} className="flex items-center text-gray-700">
                      <svg className="w-5 h-5 mr-2 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                      <span className="flex-1">{feature}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-600">No features listed.</li>
                )}
              </ul>
            </div>
            
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-2xl font-bold text-black mb-4">Pricing</h2>
              <p className="text-2xl font-bold text-black">{event.price}</p>
              <p className="text-sm text-gray-500 mt-1">Per person</p>
              
              <div className="mt-4 space-y-3">
                <button 
                  onClick={() => navigate(`/tickets/${encodeURIComponent(eventName)}`)}
                  className="w-full bg-white border border-black text-black py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-md"
                >
                  View Ticket Types
                </button>
                <button 
                  onClick={handleAddToCart}
                  className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-md"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>

          {/* Right Side - Event Image */}
          <div className="flex flex-col space-y-4">
            <div className="relative">
              <img
                src={resolveImage(event.imageUrl || event.image)}
                alt={event.name}
                className="w-full h-96 object-cover rounded-lg shadow-lg"
              />
              <div className="absolute top-4 right-4 bg-black text-white px-3 py-1 rounded-full text-sm font-medium">
                {event.category}
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-black mb-2">Quick Info</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p><span className="font-medium">Date:</span> {event.date}</p>
                <p><span className="font-medium">Time:</span> {event.time}</p>
                <p><span className="font-medium">Price:</span> {event.price}</p>
                <p><span className="font-medium">Venue:</span> {event.venue}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <button 
            onClick={() => navigate("/")}
            className="bg-gray-200 text-black px-6 py-2 rounded hover:bg-gray-300 transition-colors cursor-button"
          >
            ← Back to Events
          </button>
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* Custom Popup */}
      <CustomPopup
        message={popup.message}
        type={popup.type}
        isVisible={popup.isVisible}
        onClose={hidePopup}
      />
    </div>
  );
};

export default EventDetails;