import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import jsPDF from "jspdf";

const ReceiptPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { items = [], total = 0, email = "", paymentRecords = [] } = location.state || {};

  const handleDownload = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Payment Receipt", 14, 20);
    doc.setFontSize(12);
    doc.text(`Thank you for your purchase!`, 14, 30);
    doc.text(`Email: ${email}`, 14, 40);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 50);
    doc.text(`Total: ₹${total.toLocaleString("en-IN")}`, 14, 60);
    let y = 70;
    items.forEach((item, idx) => {
      doc.text(`${idx + 1}. ${item.name} x${item.quantity} - ₹${(item.price || item.unitPrice || 0).toLocaleString("en-IN")}`, 14, y);
      y += 10;
    });
    doc.save("receipt.pdf");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto p-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm mb-6">
          <h2 className="text-2xl font-bold text-black mb-2">Payment Receipt</h2>
          <p className="text-green-700 font-semibold mb-2">Thank you for your purchase!</p>
          <p className="text-gray-600 mb-2">Email: {email}</p>
          <p className="text-gray-600 mb-2">Date: {new Date().toLocaleDateString()}</p>
          <div className="border-t border-b border-gray-200 py-4 mb-4 mt-4">
            <table className="w-full">
              <thead>
                <tr className="text-gray-600 text-sm">
                  <th className="text-left py-2">Item</th>
                  <th className="text-center py-2">Qty</th>
                  <th className="text-right py-2">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 text-gray-900">{item.name}</td>
                    <td className="py-2 text-center text-gray-600">{item.quantity}</td>
                    <td className="py-2 text-right text-gray-900">₹{((item.price || item.unitPrice || 0) * (item.quantity || 1)).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between items-center text-lg font-bold mb-4">
            <span>Total Amount</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex gap-4 mt-6">
            <button
              onClick={handleDownload}
              className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
            >
              Download
            </button>
            <button
              onClick={() => navigate("/")}
              className="bg-gray-200 text-black px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Home
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ReceiptPage;
