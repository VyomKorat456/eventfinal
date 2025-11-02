import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import axios from "axios";


// Receipt Report Component
const Receipt = ({ items, total }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-black">Payment Receipt</h2>
        <p className="text-gray-600">Transaction ID: #EVENT{Math.random().toString(36).substr(2, 9)}</p>
        <p className="text-gray-600">{new Date().toLocaleDateString()}</p>
      </div>

      <div className="border-t border-b border-gray-200 py-4 mb-4">
        <table className="w-full">
          <thead>
            <tr className="text-gray-600 text-sm">
              <th className="text-left py-2">Item</th>
              <th className="text-center py-2">Qty</th>
              <th className="text-right py-2">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.map((item) => {
              // Fallback: use item.unitPrice, or 0 if both are missing
              let price = 0;
              if (typeof item.price === 'number') {
                price = item.price;
              } else if (typeof item.price === 'string') {
                price = parseInt(item.price.replace("₹", "").replace(/,/g, "")) || 0;
              } else if (typeof item.unitPrice === 'number') {
                price = item.unitPrice;
              }
              return (
                <tr key={item.id}>
                  <td className="py-2 text-gray-900">{item.name}</td>
                  <td className="py-2 text-center text-gray-600">{item.quantity}</td>
                  <td className="py-2 text-right text-gray-900">₹{(price * (item.quantity || 1)).toLocaleString("en-IN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center text-lg font-bold mb-4">
        <span>Total Amount</span>
        <span>₹{total.toLocaleString("en-IN")}</span>
      </div>

      <div className="text-center text-gray-600 text-sm">
        <p>Thank you for your purchase!</p>
        <p>For any queries, please contact support@events.com</p>
      </div>
    </div>
  );
};

// Simple Animated Popup Component
const SimplePopup = ({ message, isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 animate-fadeIn">
      <div className="bg-white border-2 border-black rounded-xl max-w-md w-full mx-4 p-0 relative overflow-hidden animate-popupSlideIn shadow-2xl">
        {/* Header */}
        <div className="bg-black p-4 flex items-center justify-center">
          <span className="text-2xl mr-3">💳</span>
          <h3 className="text-xl font-bold text-white">Payment Status</h3>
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

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState("Razorpay");
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
  const RZP_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

  useEffect(() => {
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  // Define helper function for price calculation
  const getItemUnitPrice = (item) => {
    const raw = typeof item.unitPrice !== 'undefined' ? item.unitPrice : item.price;
    const num = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(/[^\d.]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  // Get cart items and total from navigation state
  const { items = [], total = 0 } = location.state || {};
  const computedTotal = Array.isArray(items)
    ? items.reduce((sum, item) => sum + (getItemUnitPrice(item) * (item.quantity || 1)), 0)
    : 0;
  const payable = (typeof total === 'number' && !isNaN(total) && total > 0) ? total : computedTotal;

  const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handlePayNow = async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setPopupMessage('Please login to complete payment.');
      setShowPopup(true);
      return;
    }
    if (!email || !email.includes('@')) {
      setPopupMessage('Please enter a valid email to receive tickets.');
      setShowPopup(true);
      return;
    }
    try {
      if (!RZP_KEY_ID) {
        setPopupMessage('Razorpay key missing. Set VITE_RAZORPAY_KEY_ID in .env');
        setShowPopup(true);
        return;
      }
      const ok = await loadRazorpayScript();
      if (!ok) {
        setPopupMessage('Failed to load Razorpay. Check your network.');
        setShowPopup(true);
        return;
      }
      const options = {
        key: RZP_KEY_ID,
        amount: Math.round(payable * 100),
        currency: 'INR',
        name: 'Event Tickets',
        description: 'Ticket purchase',
        prefill: { email },
        theme: { color: '#000000' },
        handler: async (response) => {
          try {
            // Persist payment records per cart item
            const paymentRecords = [];
            for (const item of items) {
              const amount = getItemUnitPrice(item) * (item.quantity || 1);
              const res = await axios.post(`${API_BASE}/api/payments`, {
                eventId: item.eventId || null,
                amount,
                method: 'Razorpay',
                email,
                transactionId: response.razorpay_payment_id,
              }, {
                headers: { Authorization: `Bearer ${token}` },
              });
              paymentRecords.push(res.data);
            }
            try { await axios.delete(`${API_BASE}/api/cart/clear`, { headers: { Authorization: `Bearer ${token}` }}); } catch {}
            // Redirect to receipt page with payment details
            navigate('/receipt', { state: { items, total: payable, email, paymentRecords } });
          } catch (err) {
            console.error('Failed to record payment', err);
            setPopupMessage('Payment captured, but recording failed. Contact support.');
            setShowPopup(true);
          }
        },
        modal: {
          ondismiss: () => {
            setPopupMessage('Payment cancelled.');
            setShowPopup(true);
          }
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Payment failed', err);
      setPopupMessage('Failed to process payment. Please try again.');
      setShowPopup(true);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-black mb-6">Payment</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Current Order Details */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-black mb-4">Current Order Items</h2>
            {items.length === 0 ? (
              <p className="text-gray-600">No items found. Please return to cart.</p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {items.map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-black font-medium">{item.name}</p>
                      <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-black font-semibold">
                      ₹{(getItemUnitPrice(item) * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email for ticket delivery</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                  autoComplete="email"
                />
              </div>
              <div className="flex justify-between text-lg font-bold text-black mb-6">
                <span>Total Payable</span>
                <span>₹{payable.toLocaleString("en-IN")}</span>
              </div>

              <button
                onClick={handlePayNow}
                className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors cursor-pointer transform transition-all duration-200 hover:scale-105 hover:shadow-lg"
              >
                Pay Now
              </button>

              <button
                onClick={() => navigate(-1)}
                className="w-full bg-gray-200 text-black py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors mt-3 cursor-pointer"
              >
                Back to Cart
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Simple Animated Popup */}
      <SimplePopup
        message={popupMessage || "Payment update"}
        isVisible={showPopup}
        onClose={closePopup}
      />
    </div>
  );
};

export default Payment;


