import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios'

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

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [popup, setPopup] = useState({ message: "", type: "info", isVisible: false });
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080'
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

  const showPopup = (message, type = "info") => {
    setPopup({ message, type, isVisible: true });
  };

  const hidePopup = () => {
    setPopup({ ...popup, isVisible: false });
  };

  // Clear form fields every time the component is mounted
  useEffect(() => {
    setFormData({ email: "", password: "" });
  }, []);

  // Load Google Identity Services if client id is provided
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    const el = document.createElement('script')
    el.src = 'https://accounts.google.com/gsi/client'
    el.async = true
    el.defer = true
    document.head.appendChild(el)

    el.onload = () => {
      try {
        /* global google */
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse,
        })
        window.google.accounts.id.renderButton(
          document.getElementById('gsi-button'),
          { theme: 'outline', size: 'large' }
        )
      } catch (e) {
        console.warn('Google Identity SDK not available', e)
      }
    }

    return () => {
      if (el && el.parentNode) el.parentNode.removeChild(el)
    }
  }, [GOOGLE_CLIENT_ID])

  const handleGoogleCredentialResponse = (resp) => {
    const credential = resp?.credential;
    if (!credential) {
      showPopup('Google sign-in failed', 'error');
      return;
    }

    // Decode Google JWT to get user info (photo, email)
    const decodeJwt = (token) => {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
      } catch {
        return {};
      }
    };
    const userInfo = decodeJwt(credential);
    // send id token to backend
    axios.post(`${API_BASE}/api/auth/google`, { idToken: credential })
      .then(r => {
        const data = r.data;
        if (data?.token) {
          localStorage.setItem('userToken', data.token);
          localStorage.setItem('userAuthenticated', 'true');
          if (userInfo?.email) localStorage.setItem('userEmail', userInfo.email);
          if (userInfo?.picture) localStorage.setItem('userPhoto', userInfo.picture);
          showPopup('Login successful', 'success');
          setTimeout(() => navigate('/'), 1000);
        } else if (data?.message && data.message.toLowerCase().includes('not registered')) {
          showPopup('Google account not registered. Please register first.', 'error');
        } else {
          showPopup(data?.message || 'Google login failed', 'error');
        }
      })
      .catch(err => {
        const msg = err.response?.data?.message || 'Google login failed';
        if (msg.toLowerCase().includes('not registered')) {
          showPopup('Google account not registered. Please register first.', 'error');
        } else {
          showPopup(msg, 'error');
        }
      });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Call backend login
    axios.post(`${API_BASE}/api/auth/login`, { emailAddress: formData.email, password: formData.password })
      .then(res => {
        const data = res.data
        if (data?.token) {
          localStorage.setItem('userToken', data.token)
          localStorage.setItem('userAuthenticated', 'true')
          showPopup('Login successful!', 'success')
          setFormData({ email: '', password: '' })

          const selectedEvent = localStorage.getItem('selectedEvent');
          if (selectedEvent) {
            localStorage.removeItem('selectedEvent');
            setTimeout(() => navigate(`/event/${selectedEvent}`), 1200);
          } else {
            setTimeout(() => navigate('/'), 1200);
          }
        } else {
          showPopup(data?.message || 'Invalid login', 'error')
        }
      })
      .catch(err => {
        console.error('Login error', err)
        showPopup(err.response?.data?.message || 'Login failed', 'error')
      })
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg border border-black p-8 rounded-lg w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Login Form</h2>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border border-black rounded"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border border-black rounded"
          required
        />
        <button
          type="submit"
          className="w-full bg-black text-white py-2 rounded hover:bg-white hover:text-black hover:border-black border border-black transition-colors duration-200 cursor-button"
        >
          Login
        </button>
        <div className="my-4 text-center">Or</div>
        <div id="gsi-button" className="flex justify-center" />
        <p className="mt-4 text-center text-sm">
          Don't have an account?{' '}
          <span
            onClick={() => navigate("/register")}
            className="text-blue-600 cursor-pointer underline"
          >
            Register
          </span>
        </p>
        <p className="mt-2 text-center text-sm">
          <span
            className="text-black cursor-pointer underline hover:text-gray-700 cursor-link"
            onClick={() => navigate("/forgot-password")}
          >
            Forgot Password?
          </span>
        </p>
      </form>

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

export default Login; 