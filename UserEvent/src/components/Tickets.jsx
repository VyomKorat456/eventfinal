import React, { useEffect, useState } from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import Header from './Header';
import Footer from './Footer';

const Ticket = ({ item, ticketCode }) => {
  return (
    <div className="bg-white border-2 border-black rounded-xl p-6 mb-6 shadow-xl relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full bg-repeat" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='1' fill-rule='evenodd'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E')" }}></div>
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-2xl font-bold text-black">{item.name}</h3>
            <p className="text-gray-600">Quantity: {item.quantity}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-black">
              ₹{parseInt(item.price.replace("₹", "").replace(",", "")).toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-600 mb-1">Ticket Code:</p>
            <p className="text-lg font-mono font-bold">{ticketCode}</p>
          </div>
          <div className="bg-white p-2 rounded-lg shadow-md">
            <QRCode value={ticketCode} size={100} level="H" />
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-dashed border-gray-300">
          <p className="text-xs text-gray-500 text-center">
            This ticket serves as proof of purchase. Please present this at the event.
          </p>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute -left-4 top-1/2 w-8 h-8 bg-gray-100 rounded-full transform -translate-y-1/2"></div>
      <div className="absolute -right-4 top-1/2 w-8 h-8 bg-gray-100 rounded-full transform -translate-y-1/2"></div>
    </div>
  );
};

const Tickets = () => {
  const location = useLocation();
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    // If coming directly from payment, use the items from location state
    if (location.state?.items) {
      setTickets(location.state.items.map(item => ({
        ...item,
        ticketCode: Math.random().toString(36).substring(2, 8).toUpperCase()
      })));
    } else {
      // Otherwise, load tickets from localStorage
      const savedTickets = JSON.parse(localStorage.getItem("tickets") || "[]");
      if (savedTickets.length > 0) {
        setTickets(savedTickets);
      }
    }
  }, [location.state]);

  // Show message if no tickets are found
  if (tickets.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto p-6">
          <div className="text-center mt-20">
            <h1 className="text-3xl font-bold text-black mb-4">No Tickets Found</h1>
            <p className="text-gray-600 mb-8">You haven't purchased any tickets yet.</p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-black text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all duration-200"
            >
              Browse Events
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto p-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">Your Tickets</h1>
          <p className="text-gray-600">Thank you for your purchase! Here are your tickets.</p>
        </div>

        <div className="space-y-6">
          {tickets.map((ticket, index) => (
            <Ticket 
              key={`${ticket.id}-${index}`} 
              item={ticket} 
              ticketCode={ticket.ticketCode}
            />
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 mb-4">
            Save these tickets or take a screenshot. You'll need to show them at the event.
          </p>
          <p className="text-sm text-gray-500">
            Purchase date: {new Date(tickets[0]?.purchaseDate || Date.now()).toLocaleDateString()}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Tickets;