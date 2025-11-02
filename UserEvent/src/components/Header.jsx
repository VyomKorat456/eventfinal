import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Header = ({ onShowAbout, onShowContact }) => {
  const navigate = useNavigate();
  const [cartItemCount, setCartItemCount] = useState(0);
  const [showAbout, setShowAbout] = useState(false);
  const [showContact, setShowContact] = useState(false);

  useEffect(() => {
    // Load cart items count from localStorage
    const savedCart = localStorage.getItem('cartItems');
    if (savedCart) {
      const items = JSON.parse(savedCart);
      const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
      setCartItemCount(totalCount);
    }
  }, []);

  const handleLogout = () => {
    // Clear authentication and cart data
    localStorage.removeItem('userAuthenticated');
    localStorage.removeItem('userToken');
    localStorage.removeItem('cartItems');
    localStorage.removeItem('selectedEvent');
    navigate("/");
  };

  // Check authentication status
  const isAuthenticated = !!localStorage.getItem('userToken');
  const userEmail = localStorage.getItem('userEmail');
  const userPhoto = localStorage.getItem('userPhoto');
  const userName = localStorage.getItem('userName');
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getUserAvatar = () => {
    if (userPhoto) {
      return <img src={userPhoto} alt="User Avatar" className="rounded-full w-8 h-8" />;
    } else if (userName) {
      const firstLetter = userName.charAt(0).toUpperCase();
      return (
        <div className="rounded-full w-8 h-8 bg-gray-300 flex items-center justify-center text-black font-bold">
          {firstLetter}
        </div>
      );
    } else {
      return null;
    }
  };

  return (
    <>
      <header className="bg-black text-white shadow-lg p-4 flex justify-between items-center">
        <div className="text-2xl font-bold tracking-wide">Event Management System</div>
        <nav className="space-x-6 relative">
          <a href="/" className="hover:underline cursor-link">Home</a>
          <button 
            onClick={() => navigate("/cart")}
            className="hover:underline cursor-button relative"
          >
            Cart
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>
          <button
            className="hover:underline cursor-button"
            onClick={() => setShowAbout(true)}
          >
            About
          </button>
          <button
            className="hover:underline cursor-button"
            onClick={() => setShowContact(true)}
          >
            Contact
          </button>
          {/* Show user icon and dropdown if authenticated, else show Register/Login */}
          {isAuthenticated ? (
            <div className="relative inline-block">
              <button
                onClick={() => setShowUserMenu((v) => !v)}
                className="flex items-center bg-white text-black px-3 py-1 rounded shadow border border-white transition-colors cursor-pointer hover:bg-black hover:text-white"
              >
                {getUserAvatar()}
                <span className="font-semibold">User</span>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 animate-fadeIn">
                  <div className="flex items-center p-4 border-b border-gray-100">
                    {getUserAvatar()}
                    <div>
                      <div className="font-semibold text-black text-sm">{userEmail || 'User'}</div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-black hover:bg-gray-100 border-t border-gray-100 rounded-b-lg font-semibold cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => navigate("/register")}
                className="bg-white text-black px-3 py-1 rounded shadow hover:bg-black hover:text-white border border-white transition-colors cursor-button"
              >
                Register
              </button>
              <button
                onClick={() => navigate("/login")}
                className="bg-white text-black px-3 py-1 rounded shadow hover:bg-black hover:text-white border border-white transition-colors cursor-button ml-2"
              >
                Login
              </button>
            </>
          )}
        </nav>
      </header>

      {/* About Modal */}
      {showAbout && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-0 relative overflow-hidden transform transition-all duration-300 scale-100 animate-slideIn">
            {/* Banner */}
            <div className="bg-gray-900 p-6 flex items-center transform transition-transform duration-300 hover:scale-105">
              <svg className="w-12 h-12 text-white mr-4 animate-pulse" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="none" />
                <path stroke="white" strokeWidth="2" d="M12 8v4m0 4h.01" />
              </svg>
              <h2 className="text-3xl font-extrabold text-white">About Event Management System</h2>
            </div>
            <div className="p-8">
              {/* Who We Are */}
              <div className="transform transition-all duration-300 hover:scale-105 hover:bg-gray-50 p-4 rounded-lg">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Who We Are</h3>
                <p className="mb-4 text-gray-800">
                  Event Management System is your trusted platform for discovering, booking, and managing tickets for all kinds of events. We connect people with experiences that matter.
                </p>
              </div>
              {/* What We Offer */}
              <div className="transform transition-all duration-300 hover:scale-105 hover:bg-gray-50 p-4 rounded-lg mt-4">
                <h3 className="text-xl font-bold text-gray-900 mb-2">What We Offer</h3>
                <ul className="list-disc pl-6 mb-4 text-gray-800 space-y-1">
                  <li className="transform transition-all duration-200 hover:translate-x-2">Easy event discovery by category: Music, Sports, Tech, Art, Food, Marriage, and more.</li>
                  <li className="transform transition-all duration-200 hover:translate-x-2">Secure and fast ticket booking with instant confirmation.</li>
                  <li className="transform transition-all duration-200 hover:translate-x-2">User-friendly registration and login process.</li>
                  <li className="transform transition-all duration-200 hover:translate-x-2">Personalized event recommendations.</li>
                  <li className="transform transition-all duration-200 hover:translate-x-2">Safe payment processing—your data is protected.</li>
                  <li className="transform transition-all duration-200 hover:translate-x-2">Support for event organizers to reach a wider audience.</li>
                </ul>
              </div>
              {/* Why Choose Us */}
              <div className="transform transition-all duration-300 hover:scale-105 hover:bg-gray-50 p-4 rounded-lg mt-4">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Why Choose Us?</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-start transform transition-all duration-200 hover:scale-105">
                    <span className="text-gray-900 mr-2">✔️</span>
                    <span>Wide variety of events for every interest</span>
                  </div>
                  <div className="flex items-start transform transition-all duration-200 hover:scale-105">
                    <span className="text-gray-900 mr-2">✔️</span>
                    <span>Modern, secure, and easy-to-use platform</span>
                  </div>
                  <div className="flex items-start transform transition-all duration-200 hover:scale-105">
                    <span className="text-gray-900 mr-2">✔️</span>
                    <span>Dedicated support for users and organizers</span>
                  </div>
                  <div className="flex items-start transform transition-all duration-200 hover:scale-105">
                    <span className="text-gray-900 mr-2">✔️</span>
                    <span>Continuous updates and new features</span>
                  </div>
                </div>
              </div>
              {/* Call to Action */}
              <div className="mt-6 text-center transform transition-all duration-300 hover:scale-105">
                <span className="text-gray-900 font-semibold">
                  Start exploring events today!
                </span>
              </div>
            </div>
            <button
              className="absolute top-3 right-4 text-gray-700 hover:text-red-600 text-3xl font-bold cursor-button transform transition-all duration-200 hover:scale-110 hover:rotate-90"
              onClick={() => setShowAbout(false)}
              aria-label="Close"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {showContact && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-8 relative transform transition-all duration-300 scale-100 animate-slideIn">
            <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center transform transition-all duration-300 hover:scale-105">Contact Us</h2>
            <p className="text-gray-700 mb-6 text-center">
              Have questions, need support, or want to partner with us? Fill out the form below or reach us directly!
            </p>
            <form className="space-y-4">
              <div className="transform transition-all duration-200 hover:scale-105">
                <label className="block text-gray-800 mb-1 font-medium">Name</label>
                <input type="text" className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-200" placeholder="Your Name" />
              </div>
              <div className="transform transition-all duration-200 hover:scale-105">
                <label className="block text-gray-800 mb-1 font-medium">Email</label>
                <input type="email" className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-200" placeholder="you@email.com" />
              </div>
              <div className="transform transition-all duration-200 hover:scale-105">
                <label className="block text-gray-800 mb-1 font-medium">Message</label>
                <textarea className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-200" rows="4" placeholder="How can we help you?"></textarea>
              </div>
              <button type="submit" className="w-full bg-gray-900 text-white py-2 rounded font-semibold hover:bg-black transition-all duration-200 cursor-button transform hover:scale-105 hover:shadow-lg">Send Message</button>
            </form>
            <div className="mt-8 text-center text-gray-700 text-sm">
              <div className="transform transition-all duration-200 hover:scale-105">Email: <a href="mailto:support@eventsystem.com" className="underline cursor-link hover:text-gray-900 transition-colors">support@eventsystem.com</a></div>
              <div className="mt-2">
                <div className="font-medium text-gray-900">For any queries, contact us:</div>
                <div className="transform transition-all duration-200 hover:scale-105">Vyom: <a href="tel:7984380930" className="underline cursor-link hover:text-gray-900 transition-colors">7984380930</a></div>
                <div className="transform transition-all duration-200 hover:scale-105">Priya: <a href="tel:7600055872" className="underline cursor-link hover:text-gray-900 transition-colors">7600055872</a></div>
              </div>
              <div className="mt-2">Support Hours: Mon-Fri, 9am-6pm</div>
            </div>
            <button
              className="absolute top-3 right-4 text-gray-700 hover:text-red-600 text-3xl font-bold cursor-button transform transition-all duration-200 hover:scale-110 hover:rotate-90"
              onClick={() => setShowContact(false)}
              aria-label="Close"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;