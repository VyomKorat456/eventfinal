import React, { useState } from "react";

const Footer = () => {
  const [showPrivacy, setShowPrivacy] = useState(false);

  return (
    <>
      <footer className="bg-black text-white text-center p-4 mt-8 shadow-inner">
        &copy; {new Date().getFullYear()} Event Management System. All rights reserved. |{" "}
        <button
          className="underline hover:text-gray-300 cursor-link transform transition-all duration-200 hover:scale-105"
          onClick={() => setShowPrivacy(true)}
        >
          Privacy Policy
        </button>
      </footer>

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 relative transform transition-all duration-300 scale-100 animate-slideIn">
            <h2 className="text-2xl font-bold mb-4 text-black text-center transform transition-all duration-300 hover:scale-105">Privacy Policy</h2>
            <div className="text-black text-left space-y-2 max-h-96 overflow-y-auto">
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Event Management System</strong> respects your privacy. We collect only the information necessary to provide our services, such as your name, email, and event preferences.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  Your data is used solely for registration, ticketing, and improving your experience. We do not sell or share your personal information with third parties, except as required by law.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  All payment information is handled securely by trusted third-party payment processors. We do not store your payment details.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Cookies and Tracking:</strong> We use cookies and similar technologies to enhance your browsing experience, remember your preferences, and analyze site traffic. You can control cookie preferences in your browser settings.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Account Security:</strong> We take reasonable steps to protect your account information. Please keep your password confidential and notify us immediately of any unauthorized use.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Event Communications:</strong> By registering for events, you agree to receive emails related to your bookings, event updates, and important notifications. You can opt out of promotional emails at any time.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Children's Privacy:</strong> Our services are not intended for children under 13. We do not knowingly collect personal information from children.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Data Retention:</strong> We retain your information only as long as necessary to provide our services and comply with legal obligations.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Third-Party Links:</strong> Our website may contain links to third-party sites. We are not responsible for their privacy practices.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  <strong>Policy Updates:</strong> We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date.
                </p>
              </div>
              <div className="transform transition-all duration-200 hover:scale-105 hover:bg-gray-50 p-2 rounded">
                <p>
                  By using our website, you consent to our privacy practices. If you have any questions, please contact us via the information provided on our Contact page.
                </p>
              </div>
            </div>
            <button
              className="absolute top-2 right-2 text-black hover:text-red-600 text-2xl font-bold cursor-button transform transition-all duration-200 hover:scale-110 hover:rotate-90"
              onClick={() => setShowPrivacy(false)}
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

export default Footer; 