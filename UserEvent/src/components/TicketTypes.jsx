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

const ticketData = {
  music: {
    eventName: "Bollywood Music Night",
    eventImage: "/music.jpg",
    eventVenue: "Taj Palace Hotel",
    eventDate: "July 15, 2025",
    eventTime: "7:00 PM - 11:00 PM",
    tickets: [
      {
        name: "Basic Pass",
        price: "₹2,500",
        originalPrice: "₹3,500",
        features: [
          "General seating area",
          "Access to food stalls",
          "Event souvenir",
          "Basic parking"
        ],
        description: "Perfect for music lovers who want to enjoy the Bollywood experience at an affordable price.",
        color: "bg-gray-100",
        borderColor: "border-gray-300"
      },
      {
        name: "Premium Pass",
        price: "₹4,500",
        originalPrice: "₹5,500",
        features: [
          "Premium seating area",
          "Complimentary food & beverages",
          "Meet & greet with artists",
          "VIP parking",
          "Exclusive merchandise"
        ],
        description: "Enhanced experience with premium seating and exclusive artist interactions.",
        color: "bg-white",
        borderColor: "border-black",
        popular: true
      },
      {
        name: "VIP Experience",
        price: "₹7,500",
        originalPrice: "₹9,000",
        features: [
          "Front row seating",
          "All-inclusive food & drinks",
          "Private meet & greet session",
          "Valet parking",
          "Premium merchandise package",
          "Photo opportunity with artists"
        ],
        description: "Ultimate Bollywood experience with the best seats and exclusive privileges.",
        color: "bg-black",
        borderColor: "border-black",
        textColor: "text-white"
      }
    ]
  },
  sports: {
    eventName: "Cricket Championship Match",
    eventImage: "/sport.jpg",
    eventVenue: "narendra modi stadium",
    eventDate: "August 20, 2025",
    eventTime: "6:30 PM - 9:30 PM",
    tickets: [
      {
        name: "General Stand",
        price: "₹1,800",
        originalPrice: "₹2,500",
        features: [
          "General seating in stands",
          "Access to food courts",
          "Match program",
          "Basic facilities"
        ],
        description: "Great view of the cricket action from the general stands.",
        color: "bg-gray-100",
        borderColor: "border-gray-300"
      },
      {
        name: "Premium Stand",
        price: "₹3,200",
        originalPrice: "₹4,000",
        features: [
          "Premium seating area",
          "Complimentary refreshments",
          "Meet players after match",
          "Covered seating",
          "Exclusive match program"
        ],
        description: "Premium viewing experience with player interaction opportunities.",
        color: "bg-white",
        borderColor: "border-black",
        popular: true
      },
      {
        name: "VIP Box",
        price: "₹5,500",
        originalPrice: "₹7,000",
        features: [
          "Private VIP box seating",
          "All-inclusive catering",
          "Pre-match player meet",
          "Dedicated host",
          "Premium parking",
          "Exclusive merchandise"
        ],
        description: "Luxury experience with private box and exclusive player access.",
        color: "bg-black",
        borderColor: "border-black",
        textColor: "text-white"
      }
    ]
  },
  tech: {
    eventName: "India Tech Summit 2025",
    eventImage: "/tech.jpg",
    eventVenue: "Bangalore International Centre",
    eventDate: "September 10, 2025",
    eventTime: "9:00 AM - 6:00 PM",
    tickets: [
      {
        name: "Standard Pass",
        price: "₹5,000",
        originalPrice: "₹8,000",
        features: [
          "Access to all sessions",
          "Networking lunch",
          "Event materials",
          "Certificate of attendance"
        ],
        description: "Complete access to all tech summit sessions and networking opportunities.",
        color: "bg-gray-100",
        borderColor: "border-gray-300"
      },
      {
        name: "Professional Pass",
        price: "₹8,500",
        originalPrice: "₹12,000",
        features: [
          "Priority seating at sessions",
          "Exclusive networking events",
          "Workshop participation",
          "Premium lunch & coffee",
          "Digital materials access"
        ],
        description: "Enhanced professional experience with priority access and exclusive events.",
        color: "bg-white",
        borderColor: "border-black",
        popular: true
      },
      {
        name: "Executive Pass",
        price: "₹15,000",
        originalPrice: "₹20,000",
        features: [
          "VIP seating at all sessions",
          "Private meetings with speakers",
          "Exclusive dinner reception",
          "Premium workshop access",
          "Dedicated concierge",
          "Lifetime digital access"
        ],
        description: "Executive-level access with private meetings and exclusive networking.",
        color: "bg-black",
        borderColor: "border-black",
        textColor: "text-white"
      }
    ]
  },
  art: {
    eventName: "Contemporary Indian Art Exhibition",
    eventImage: "/art.jpg",
    eventVenue: "National Gallery of Modern Art",
    eventDate: "October 5, 2025",
    eventTime: "10:00 AM - 8:00 PM",
    tickets: [
      {
        name: "General Admission",
        price: "₹800",
        originalPrice: "₹1,200",
        features: [
          "Exhibition access",
          "Audio guide",
          "Basic refreshments",
          "Exhibition catalog"
        ],
        description: "Complete access to the contemporary Indian art exhibition.",
        color: "bg-gray-100",
        borderColor: "border-gray-300"
      },
      {
        name: "Curator's Tour",
        price: "₹1,800",
        originalPrice: "₹2,500",
        features: [
          "Guided tour by curator",
          "Artist meet & greet",
          "Premium refreshments",
          "Signed catalog",
          "Exclusive art workshop"
        ],
        description: "Enhanced experience with curator-led tours and artist interactions.",
        color: "bg-white",
        borderColor: "border-black",
        popular: true
      },
      {
        name: "Collector's Experience",
        price: "₹3,500",
        originalPrice: "₹5,000",
        features: [
          "Private curator tour",
          "Exclusive artist dinner",
          "Art purchase consultation",
          "VIP parking",
          "Limited edition prints",
          "Annual membership"
        ],
        description: "Ultimate art collector experience with exclusive access and consultations.",
        color: "bg-black",
        borderColor: "border-black",
        textColor: "text-white"
      }
    ]
  },
  food: {
    eventName: "Indian Street Food Festival",
    eventImage: "/food.jpg",
    eventVenue: "Chandni Chowk Food Court",
    eventDate: "November 12, 2025",
    eventTime: "11:00 AM - 9:00 PM",
    tickets: [
      {
        name: "Food Explorer",
        price: "₹1,200",
        originalPrice: "₹1,800",
        features: [
          "Access to all food stalls",
          "Food tasting tokens",
          "Cultural performances",
          "Basic seating area"
        ],
        description: "Explore the diverse flavors of Indian street food.",
        color: "bg-gray-100",
        borderColor: "border-gray-300"
      },
      {
        name: "Gourmet Experience",
        price: "₹2,500",
        originalPrice: "₹3,200",
        features: [
          "Unlimited food tasting",
          "Chef's table experience",
          "Cooking demonstrations",
          "Premium seating",
          "Exclusive food workshops"
        ],
        description: "Enhanced culinary experience with unlimited tastings and chef interactions.",
        color: "bg-white",
        borderColor: "border-black",
        popular: true
      },
      {
        name: "VIP Food Journey",
        price: "₹4,500",
        originalPrice: "₹6,000",
        features: [
          "All-inclusive food & drinks",
          "Private chef sessions",
          "Exclusive food tours",
          "VIP seating area",
          "Take-home food package",
          "Annual food festival pass"
        ],
        description: "Ultimate food experience with private sessions and exclusive access.",
        color: "bg-black",
        borderColor: "border-black",
        textColor: "text-white"
      }
    ]
  },
  marriage: {
    eventName: "Indian Wedding Planning Expo",
    eventImage: "/marriage.jpg",
    eventVenue: "party plot gift city",
    eventDate: "December 8, 2025",
    eventTime: "10:00 AM - 5:00 PM",
    tickets: [
      {
        name: "Basic Access",
        price: "₹500",
        originalPrice: "₹800",
        features: [
          "Expo floor access",
          "Vendor information",
          "Basic consultation",
          "Event materials"
        ],
        description: "Access to all wedding vendors and basic planning information.",
        color: "bg-gray-100",
        borderColor: "border-gray-300"
      },
      {
        name: "Planning Plus",
        price: "₹1,200",
        originalPrice: "₹1,800",
        features: [
          "Priority vendor access",
          "Personal consultation",
          "Fashion show access",
          "Planning toolkit",
          "Exclusive discounts"
        ],
        description: "Enhanced planning experience with personal consultations and exclusive access.",
        color: "bg-white",
        borderColor: "border-black",
        popular: true
      },
      {
        name: "Luxury Planning",
        price: "₹2,500",
        originalPrice: "₹3,500",
        features: [
          "VIP vendor access",
          "Personal wedding planner",
          "Exclusive fashion shows",
          "Luxury venue tours",
          "Premium consultation",
          "Annual planning support"
        ],
        description: "Luxury wedding planning experience with dedicated support and exclusive access.",
        color: "bg-black",
        borderColor: "border-black",
        textColor: "text-white"
      }
    ]
  }
};

const TicketTypes = () => {
  const { eventName } = useParams();
  const navigate = useNavigate();
  const [selectedTickets, setSelectedTickets] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [popup, setPopup] = useState({ message: "", type: "info", isVisible: false });
  const [eventInfo, setEventInfo] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/api/events`);
        const events = Array.isArray(res.data) ? res.data : [];
        const matched = events.filter(e => (e.name || '').trim().toLowerCase() === (eventName || '').trim().toLowerCase());
        if (matched.length === 0) {
          setError('Event not found');
          setEventInfo(null);
          setTickets([]);
        } else {
          const best = matched.reduce((min, cur) => (typeof cur.price === 'number' && cur.price < (min?.price ?? Number.MAX_VALUE)) ? cur : min, matched[0]);
          setEventInfo({
            eventName: best.name,
            eventImage: best.imageUrl || best.image,
            eventVenue: best.location || best.venue,
            eventDate: best.date,
            eventTime: best.time,
          });
          const tks = matched.map(e => ({
            id: e.id,
            name: e.ticketCategory || e.category || 'General',
            price: e.price,
            capacity: e.capacity ?? e.maxAttendees,
          }));
          setTickets(tks);
        }
      } catch (err) {
        console.error('Failed to load tickets', err);
        setError('Failed to load tickets');
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [eventName]);

  const showPopup = (message, type = "info") => {
    setPopup({ message, type, isVisible: true });
  };

  const hidePopup = () => {
    setPopup({ ...popup, isVisible: false });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-xl font-semibold">Loading tickets...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !eventInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-black mb-4">Event Not Found</h1>
          <button 
            onClick={() => navigate("/")}
            className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors cursor-button"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleTicketSelect = (ticket) => {
    setSelectedTickets(prev => {
      const isSelected = prev.some(selected => selected.name === ticket.name);
      if (isSelected) {
        // Deselect if the same ticket is clicked again
        return [];
      }
      // Enforce only one ticket type selected at a time
      return [ticket];
    });
  };

  const handleProceedToPayment = () => {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem('userAuthenticated') === 'true';
    if (!isAuthenticated) {
      showPopup("Please login first to select tickets!", "warning");
      setTimeout(() => navigate("/login"), 2000);
      return;
    }

    if (selectedTickets.length === 0) {
      showPopup("Please select a ticket type!", "warning");
      return;
    }

    const ticket = selectedTickets[0];
    // For direct payment navigation, keep existing behavior
    // but do not persist to localStorage here; payment page handles state.
    const cartItem = {
      id: `${category}-${ticket.name}`,
      name: eventData.eventName,
      image: eventData.eventImage,
      venue: eventData.eventVenue,
      date: eventData.eventDate,
      time: eventData.eventTime,
      price: ticket.price,
      quantity: 1,
      category
    };
    navigate('/payment', { state: { items: [cartItem] } });
  };

  const handleAddToCart = async () => {
    // Check auth
    const token = localStorage.getItem('userToken');
    if (!token) {
      showPopup("Please login first to add items to cart!", "warning");
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    if (selectedTickets.length === 0) {
      showPopup("Please select a ticket type!", "warning");
      return;
    }
    try {
      // Find the selected ticket's event entry by name and ticket category
      const res = await axios.get(`${API_BASE}/api/events`);
      const events = Array.isArray(res.data) ? res.data : [];
      const match = events.find(e => (e.name || '').trim().toLowerCase() === (eventName || '').trim().toLowerCase() && ((e.ticketCategory || e.category || 'General') === selectedTickets[0].name));
      if (!match) {
        showPopup(`No matching ticket found for ${eventName}`, 'error');
        return;
      }
      await axios.post(`${API_BASE}/api/cart/items`, { eventId: match.id, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showPopup("Added to cart successfully!", "success");
      setTimeout(() => navigate('/cart'), 1200);
    } catch (err) {
      console.error('Add to cart failed', err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        showPopup('Session expired. Please login again.', 'error');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        showPopup('Failed to add to cart. Please try again.', 'error');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto p-6">
        {/* Event Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">Choose Your Ticket</h1>
          <p className="text-xl text-gray-600">{eventInfo.eventName}</p>
        </div>

        {/* Ticket Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {tickets.map((ticket, index) => (
            <div
              key={index}
              className={`bg-white border-2 border-black rounded-lg p-6 cursor-clickable transition-all duration-300 hover:shadow-lg transform hover:scale-105 hover:-translate-y-2 ${
                selectedTickets.some(selected => selected.name === ticket.name) ? 'ring-4 ring-blue-500 scale-105' : ''
              }`}
              onClick={() => handleTicketSelect(ticket)}
            >
              {/* Ticket Header */}
              <div className="text-center mb-4 transform transition-all duration-200 hover:scale-105">
                <h3 className={`text-xl font-bold mb-2 text-black`}>
                  {ticket.name}
                </h3>
                <div className="flex items-center justify-center space-x-2">
                  <span className={`text-3xl font-bold text-black`}>
                    ₹{ticket.price}
                  </span>
                </div>
                {ticket.capacity && (
                  <p className="text-sm text-gray-600 mt-2">Capacity: {ticket.capacity}</p>
                )}
              </div>

              {/* Select Button */}
              <button
                className={`w-full py-2 px-4 rounded font-semibold transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-lg ${
                  selectedTickets.some(selected => selected.name === ticket.name)
                    ? 'bg-white text-black hover:bg-gray-100' 
                    : 'bg-black text-white hover:bg-gray-800'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleTicketSelect(ticket);
                }}
              >
                {selectedTickets.some(selected => selected.name === ticket.name) ? 'Selected' : 'Select Ticket'}
              </button>
            </div>
          ))}
        </div>

        {/* Action Buttons Description */}
        <div className="text-center mb-6">
          <p className="text-gray-600 text-sm">
            Choose your action: Go back to event details, add to cart for later, or proceed directly to payment
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <button
            onClick={() => navigate(`/event/${encodeURIComponent(eventName)}`)}
            className="bg-gray-200 text-black px-6 py-3 rounded-lg hover:bg-gray-300 transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-lg w-full sm:w-auto flex items-center justify-center"
          >
            <span className="mr-2">←</span>
            Back to Event Details
          </button>
          <button
            onClick={handleAddToCart}
            disabled={selectedTickets.length === 0}
            className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-lg w-full sm:w-auto flex items-center justify-center ${
              selectedTickets.length > 0
                ? 'bg-black text-white hover:bg-gray-800'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <span className="mr-2">🛒</span>
            Add to Cart
          </button>
          <button
            onClick={() => {
              if (selectedTickets.length === 0) {
                showPopup("Please select a ticket type first!", "warning");
                return;
              }
              // Navigate directly to payment
              const ticket = selectedTickets[0];
              const cartItem = {
                id: `${eventName}-${ticket.name}`,
                name: eventInfo.eventName,
                image: eventInfo.eventImage,
                venue: eventInfo.eventVenue,
                date: eventInfo.eventDate,
                time: eventInfo.eventTime,
                price: ticket.price,
                quantity: 1,
                category: ticket.name
              };
              navigate('/payment', {
                state: {
                  items: [cartItem],
                  total: Math.round(parseFloat(String(ticket.price).replace(/[^\d.]/g, '')) * 1.23),
                },
              });
            }}
            disabled={selectedTickets.length === 0}
            className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-lg w-full sm:w-auto flex items-center justify-center ${
              selectedTickets.length > 0
                ? 'bg-black text-white hover:bg-gray-800'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <span className="mr-2">💳</span>
            Process to Payment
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

export default TicketTypes;