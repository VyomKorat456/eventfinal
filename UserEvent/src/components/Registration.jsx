import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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

const Registration = () => {
  const navigate = useNavigate();
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    location: "",
  });
  const [popup, setPopup] = useState({ message: "", type: "info", isVisible: false });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      console.error("Google Client ID is missing or invalid.");
      return;
    }

    const initializeGoogleLogin = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleLogin,
        });
        window.google.accounts.id.renderButton(
          document.getElementById("gsi-register-btn"),
          { theme: "outline", size: "large", text: "signup_with" }
        );
      }
    };

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleLogin;
    document.head.appendChild(script);

    return () => {
      if (script && script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [GOOGLE_CLIENT_ID]);

  const handleGoogleLogin = async (response) => {
    try {
      const { credential } = response;
      const result = await axios.post("http://localhost:5174/api/auth/google-login", { credential });

      if (result.data.exists) {
        // User already exists
        showPopup("User already logged in. Please proceed to the dashboard.", "info");
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
        // New user registration
        showPopup("Google login successful! Please complete your registration.", "success");
      }
    } catch (error) {
      if (error.response && error.response.status === 403) {
        showPopup("The given origin is not allowed for the Google Client ID. Please check your configuration.", "error");
      } else if (error.response && error.response.status === 404) {
        showPopup("Google login API endpoint not found. Please check your backend configuration.", "error");
      } else {
        console.error("Google login failed:", error);
        showPopup("Google login failed. Please try again.", "error");
      }
    }
  };

  const showPopup = (message, type = "info") => {
    setPopup({ message, type, isVisible: true });
  };

  const hidePopup = () => {
    setPopup({ ...popup, isVisible: false });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      showPopup("Passwords do not match!", "error");
      return;
    }
    // Handle registration logic (API call)
    console.log("Form Submitted:", formData);
    setFormData({ name: "", email: "", password: "", confirmPassword: "", location: "" });
    
    // Show success message and redirect to login
    showPopup("Registration successful! Please login to continue.", "success");
    setTimeout(() => navigate("/login"), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg border border-black p-8 rounded-lg w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Registration Form</h2>

        <input
          type="text"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border border-black rounded"
          required
        />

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

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border border-black rounded"
          required
        />

        <input
          type="text"
          name="location"
          placeholder="City / Location"
          value={formData.location}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border border-black rounded"
          required
        />

        <button
          type="submit"
          className="w-full bg-black text-white py-2 rounded border border-black hover:bg-white hover:text-black hover:border-black transition-colors duration-200 cursor-button"
        >
          Register
        </button>

        {/* Google Login Button */}
        <div className="w-full flex flex-col items-center mt-4">
          <div id="gsi-register-btn" className="flex justify-center"></div>
        </div>

        <p className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-blue-600 cursor-pointer underline"
          >
            Login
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

export default Registration;
