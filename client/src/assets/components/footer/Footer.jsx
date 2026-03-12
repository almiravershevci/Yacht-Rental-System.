import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const scrollToContactForm = () => {
    setTimeout(() => {
      const section = document.getElementById("contact-form");
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };


  return (
    <>
      {/* ================= TOP FOOTER ================= */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full bg-white/5 backdrop-blur-xl border-t border-white/10 text-gray-300 flex flex-col md:flex-row justify-between py-14 md:py-20 px-6 md:px-32 gap-12"
      >
        {/* Left */}
        <div className="flex flex-col gap-6 md:w-1/2">
          <h2 className="text-white tracking-[0.45em] text-xl">YACHTERA</h2>

          <p className="text-gray-400 text-sm md:text-base leading-relaxed md:max-w-xl">
            Whether you're seeking the thrill of a sleek performance yacht, the
            spacious comfort of a family cruiser, or the unmatched elegance of a
            superyacht, we have the perfect vessel for your journey.
          </p>
          <Link to="/contact#contact-form" onClick={scrollToContactForm}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="bg-gradient-to-r from-[#007bff] to-[#0056b3] rounded-2xl h-14 w-56 flex items-center justify-center text-white font-semibold shadow-lg shadow-blue-500/30"
            >
              Contact us
            </motion.button>
          </Link>
        </div>

        {/* Right */}
        <div className="flex md:w-1/2 gap-10 md:gap-20 text-sm">
          {/* Company */}
          <div className="flex flex-col gap-3">
            <p className="text-white font-semibold mb-2 tracking-wide">
              Company
            </p>
            <Link
              to="/"
              onClick={scrollToTop}
              className="hover:text-blue-400 transition"
            >
              Home
            </Link>
            <Link
              to="/about"
              onClick={scrollToTop}
              className="hover:text-blue-400 transition"
            >
              About us
            </Link>
            <Link
              to="/services"
              onClick={scrollToTop}
              className="hover:text-blue-400 transition"
            >
              Services
            </Link>
            <Link
              to="/pricing"
              onClick={scrollToTop}
              className="hover:text-blue-400 transition"
            >
              Pricing
            </Link>

            <Link
              to="/contact"
              onClick={scrollToTop}
              className="hover:text-blue-400 transition"
            >
              Contact us
            </Link>
          </div>

          {/* Resources */}
          <div className="flex flex-col gap-3">
            <p className="text-white font-semibold mb-2 tracking-wide">
              Resources
            </p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Destination
            </p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Yacht Rental
            </p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Documentation
            </p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Blog & News
            </p>
          </div>

          {/* Help */}
          <div className="flex flex-col gap-3">
            <p className="text-white font-semibold mb-2 tracking-wide">Help</p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Customer Support
            </p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Terms & Conditions
            </p>
            <p className="hover:text-blue-400 transition cursor-pointer">
              Privacy Policy
            </p>
          </div>
        </div>
      </motion.div>

      {/* ================= BOTTOM BAR ================= */}
      <div className="w-full bg-[#020713]">
        <div className="border-t border-white/10 mx-6 md:mx-32" />
        <div className="flex flex-col md:flex-row justify-between text-gray-400 text-xs md:text-sm px-6 md:px-32 py-4">
          <p>© 2024 Yachtera. All rights reserved.</p>
          <p className="md:text-right">Design by TokoTem</p>
        </div>
      </div>
    </>
  );
};

export default Footer;
