import React from "react";
import { Routes, Route } from "react-router-dom";

import Homepage from "./pages/homepage/Homepage";
import About from "./pages/aboutUs/AbousUs";
import Services from "./pages/services/Services";
import Pricing from "./pages/pricing/Pricing";
import Contact from "./pages/contact/Contact";
import Login from "./pages/auth/Login";
import SignUp from "./pages/auth/SignUp";
import Fleet from "./pages/fleet/Fleet";
import YachtDetails from "./pages/fleet/YachtDetails";
import Reviews from "./pages/reviews/Reviews";
import DiscoverMore from "./pages/discover/discoverMore";
import Dashboard from "./pages/admin/Dashboard";
import Bookings from "./pages/admin/Bookings";
import Yachts from "./pages/admin/Yachts";
import Customers from "./pages/admin/Customers";
import Payments from "./pages/admin/Payments";
import Messages from "./pages/admin/Messages";
import Reports from "./pages/admin/Reports";
import Settings from "./pages/admin/Settings";
import MyBookings from "./pages/user/MyBookings";



function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<Services />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/fleet" element={<Fleet />} />
      <Route path="/fleet/:slug" element={<YachtDetails />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/discover-more" element={<DiscoverMore />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard/bookings" element={<Bookings />} />
      <Route path="/dashboard/yachts" element={<Yachts />} />
      <Route path="/dashboard/customers" element={<Customers />} />
      <Route path="/dashboard/payments" element={<Payments />} />
      <Route path="/dashboard/messages" element={<Messages />} />
      <Route path="/dashboard/reports" element={<Reports />} />
      <Route path="/dashboard/settings" element={<Settings />} />
      
      {/* User Routes */}
      <Route path="/my-bookings" element={<MyBookings />} />



    </Routes>
  );
}

export default App;
