import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../../contexts/AuthContext";

import instagramIcon from "../../pictures/aboutUs/instagram.png";
import twitterIcon from "../../pictures/aboutUs/twitter.png";
import phoneIcon from "../../pictures/aboutUs/phone.png";
import mailIcon from "../../pictures/aboutUs/mail.png";
import sailboatIcon from "../../pictures/aboutUs/sailboat.png";

const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      navigate("/login"); // Navigate anyway
    }
  };
  return (
    <>
      {/* ================= TOP BAR ================= */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full h-14 bg-white/10 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 md:px-10 text-gray-300 text-xs md:text-sm"
      >
        <div className="flex items-center gap-4">
          <img
            src={instagramIcon}
            className="w-5 h-5 opacity-80"
            alt="Instagram"
          />
          <span className="hidden sm:inline hover:text-blue-400 transition">
            official.yachtera
          </span>
          <img src={twitterIcon} className="w-5 h-5 opacity-80" alt="Twitter" />
          <span className="hidden sm:inline hover:text-blue-400 transition">
            yachtera
          </span>
        </div>

        <div className="flex items-center gap-4">
          <img src={phoneIcon} className="w-5 h-5 opacity-80" alt="Phone" />
          <span className="hidden sm:inline">1233456789</span>
          <img src={mailIcon} className="w-4 h-4 opacity-80" alt="Mail" />
          <span className="hidden sm:inline">support@yacht.com</span>
        </div>
      </motion.div>

      {/* ================= NAVBAR ================= */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full h-24 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 md:px-16"
      >
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 text-white tracking-[0.25em]"
        >
          <img src={sailboatIcon} className="w-7 h-7" alt="Logo" />
          <h3 className="text-xl font-semibold">YACHTERA</h3>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-300">
          {[
            { name: "Home", path: "/" },
            { name: "About us", path: "/about" },
            { name: "Services", path: "/services" },
            { name: "Pricing", path: "/pricing" },
            { name: "Contact", path: "/contact" },
          ].map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="relative hover:text-white transition after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-blue-500 hover:after:w-full after:transition-all"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4">
          {/* Admin Dashboard - Only show for admin users */}
          {isAuthenticated && isAdmin && (
            <motion.div whileHover={{ scale: 1.05 }}>
              <Link
                to="/dashboard"
                className="
          h-12 px-6
          flex items-center justify-center
          rounded-2xl
          text-sm font-semibold whitespace-nowrap
          text-[#0056b3]
          border border-[#0056b3]
          hover:text-[#003f8a]
          hover:border-[#003f8a]
          transition
        "
              >
                Admin Dashboard
              </Link>
            </motion.div>
          )}

          {/* My Bookings - Show for regular users */}
          {isAuthenticated && !isAdmin && (
            <motion.div whileHover={{ scale: 1.05 }}>
              <Link
                to="/my-bookings"
                className="
          h-12 px-6
          flex items-center justify-center
          rounded-2xl
          text-sm font-semibold whitespace-nowrap
          text-blue-400
          border border-blue-400/50
          hover:text-blue-300
          hover:border-blue-300
          transition
        "
              >
                My Bookings
              </Link>
            </motion.div>
          )}

          {/* Welcome Message or Login/Logout */}
          {isAuthenticated ? (
            <>
              {/* Welcome Message */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-gray-300 text-sm"
              >
                Welcome,{" "}
                <span className="text-blue-400 font-semibold">
                  {(() => {
                    // If admin, show "admin" (lowercase)
                    if (isAdmin) {
                      return "admin";
                    }
                    // For regular users, extract name from email prefix (part before @)
                    // e.g., "jona@example.com" -> "jona"
                    const email = user?.email || "";
                    const nameFromEmail = email ? email.split("@")[0] : null;
                    
                    // Try to get display name in order: username, fullName, email prefix, fallback
                    const displayName =
                      user?.username ||
                      user?.fullName ||
                      nameFromEmail ||
                      "User";
                    
                    // Return lowercase name (matching the pattern "welcome admin" / "welcome jona")
                    return displayName.toLowerCase();
                  })()}
                </span>
              </motion.div>

              {/* Logout Button */}
              <motion.div whileHover={{ scale: 1.05 }}>
                <button
                  onClick={handleLogout}
                  className="bg-gradient-to-r from-red-600 to-red-700
                     text-white rounded-2xl w-28 h-12 font-semibold
                     flex items-center justify-center shadow-lg shadow-red-500/30
                     hover:from-red-700 hover:to-red-800 transition"
                >
                  Log out
                </button>
              </motion.div>
            </>
          ) : (
            /* Login Button */
            <motion.div whileHover={{ scale: 1.05 }}>
              <Link
                to="/login"
                className="bg-gradient-to-r from-[#007bff] to-[#0056b3]
                   text-white rounded-2xl w-28 h-12 font-semibold
                   flex items-center justify-center shadow-lg shadow-blue-500/30"
              >
                Log in
              </Link>
            </motion.div>
          )}
        </div>


        {/* Mobile placeholder */}
        <div className="md:hidden text-gray-300 text-sm">Menu</div>
      </motion.nav>
    </>
  );
};

export default Header;
