import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Registration from "./components/Registration";
import Login from "./components/Login";
import ForgotPassword from "./components/ForgotPassword";
import Home from "./components/Home";
import EventDetails from "./components/EventDetails";
import TicketTypes from "./components/TicketTypes";
import Cart from "./components/Cart";
import Payment from "./components/Payment";
import ReceiptPage from "./components/ReceiptPage";

function App() {
 
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/event/:eventName" element={<EventDetails />} />
        <Route path="/tickets/:eventName" element={<TicketTypes />} />
        <Route path="/cart" element={<Cart />} />
  <Route path="/payment" element={<Payment />} />
  <Route path="/receipt" element={<ReceiptPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
