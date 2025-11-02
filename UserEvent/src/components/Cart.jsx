import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import axios from "axios";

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

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [popup, setPopup] = useState({ message: "", type: "info", isVisible: false });
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

  const showPopup = (message, type = "info") => {
    setPopup({ message, type, isVisible: true });
  };

  const hidePopup = () => {
    setPopup({ ...popup, isVisible: false });
  };
  const resolveImage = (src) => {
    if (!src) return '/art.jpg';
    if (typeof src !== 'string') return '/art.jpg';
    if (src.startsWith('http')) return src;
    return `${API_BASE}${src.startsWith('/') ? '' : '/'}${src}`;
  };

  const fetchCartItems = async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setCartItems([]);
      setTotalAmount(0);
      return;
    }
    try {
      const res = await axios.get(`${API_BASE}/api/cart/items`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const items = Array.isArray(res.data) ? res.data : [];
      setCartItems(items);
      calculateTotal(items);
    } catch (err) {
      console.error('Failed to fetch cart', err);
      showPopup('Failed to fetch cart from server', 'error');
    }
  };

  useEffect(() => {
    fetchCartItems();
  }, []);

  const getItemUnitPrice = (item) => {
    const raw = typeof item.unitPrice !== 'undefined' ? item.unitPrice : item.price;
    const num = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(/[^\d.]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  const calculateTotal = (items) => {
    const total = items.reduce((sum, item) => {
      const price = getItemUnitPrice(item);
      return sum + (price * (item.quantity || 0));
    }, 0);
    setTotalAmount(total);
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity > 5) {
      showPopup('Maximum quantity allowed is 5 tickets per event!', 'warning');
      return;
    }
    if (newQuantity <= 0) {
      await removeFromCart(itemId);
      return;
    }
    try {
      const token = localStorage.getItem('userToken');
      await axios.put(`${API_BASE}/api/cart/items/${itemId}`, { quantity: newQuantity }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchCartItems();
    } catch (err) {
      console.error('Failed to update quantity', err);
      showPopup('Failed to update quantity', 'error');
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const token = localStorage.getItem('userToken');
      await axios.delete(`${API_BASE}/api/cart/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showPopup('Item removed from cart successfully!', 'success');
      await fetchCartItems();
    } catch (err) {
      console.error('Failed to remove item', err);
      showPopup('Failed to remove item', 'error');
    }
  };

  const clearCart = async () => {
    try {
      const token = localStorage.getItem('userToken');
      await axios.delete(`${API_BASE}/api/cart/clear`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems([]);
      setTotalAmount(0);
      showPopup('Cart cleared successfully!', 'success');
    } catch (err) {
      console.error('Failed to clear cart', err);
      showPopup('Failed to clear cart', 'error');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        {/* Header */}
        <Header />

        {/* Empty Cart */}
        <main className="flex-1 flex flex-col items-center justify-center py-12 px-4">
          <div className="text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h1 className="text-3xl font-bold text-black mb-4">Your Cart is Empty</h1>
            <p className="text-gray-600 mb-8">Add some events to your cart to get started!</p>
            <button
              onClick={() => navigate("/")}
              className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors cursor-button"
            >
              Browse Events
            </button>
          </div>
        </main>

        {/* Footer */}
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-black">Shopping Cart</h1>
          <button
            onClick={clearCart}
            className="text-red-600 hover:text-red-800 font-medium cursor-link"
          >
            Clear Cart
          </button>
        </div>

        {/* Cart Items */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm transform transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-gray-300">
                  <div className="flex items-start space-x-4">
                    <img
                      src={resolveImage(item.imageUrl || item.image)}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg transform transition-transform duration-300 hover:scale-110"
                    />
                    
                    {/* Event Details */}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-black mb-2 transform transition-all duration-200 hover:scale-105">{item.name}</h3>
                      <p className="text-gray-600 text-sm mb-2">{item.venue}</p>
                      <p className="text-gray-600 text-sm mb-2">{item.date} • {item.time}</p>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-4 mt-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-all duration-200 cursor-button transform hover:scale-110 hover:shadow-md"
                          >
                            -
                          </button>
                          <span className="text-lg font-medium text-black w-8 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-all duration-200 cursor-button transform hover:scale-110 hover:shadow-md"
                          >
                            +
                          </button>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-lg font-bold text-black">
                            ₹{(getItemUnitPrice(item) * item.quantity).toLocaleString('en-IN')}
                          </p>
                          <p className="text-sm text-gray-500">
                            ₹{getItemUnitPrice(item).toLocaleString('en-IN')} each
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-600 hover:text-red-800 p-2 cursor-button transform transition-all duration-200 hover:scale-110 hover:rotate-90"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-black mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service Fee</span>
                  <span>₹{(totalAmount * 0.05).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>₹{(totalAmount * 0.18).toLocaleString('en-IN')}</span>
                </div>
                <hr className="border-gray-300" />
                <div className="flex justify-between text-lg font-bold text-black">
                  <span>Total</span>
                  <span>₹{(totalAmount * 1.23).toLocaleString('en-IN')}</span>
                </div>
              </div>
              
              <button
                onClick={() =>
                  navigate('/payment', {
                    state: {
                      items: cartItems,
                      total: Math.round(totalAmount * 1.23),
                    },
                  })
                }
                className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors cursor-button"
              >
                Proceed to Payment
              </button>
              
              <button
                onClick={() => navigate("/")}
                className="w-full bg-gray-200 text-black py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors mt-3 cursor-button"
              >
                Continue Event Booking
              </button>
            </div>
          </div>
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

export default Cart;