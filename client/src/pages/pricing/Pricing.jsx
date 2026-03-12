import React, { useState, useEffect } from "react";

import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import { Link } from "react-router-dom";



import aquaHorizonImg from "../../assets/pictures/homePage/aqua_horizon.webp";
import oceanDreamImg from "../../assets/pictures/homePage/ocean_dream.webp";
import seaBreezeImg from "../../assets/pictures/homePage/sea_breeze.webp";

import client1Img from "../../assets/pictures/pricing/client1.jpg";
import client2Img from "../../assets/pictures/pricing/client2.jpg";

import consultationImg from "../../assets/pictures/services/consultation.jpg";

const Pricing = () => {
  const [showChatPopup, setShowChatPopup] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: "expert", text: "Hi 👋 I'm Alex, your yacht specialist. How can I help you today?" },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingData, setBookingData] = useState({
    name: "",
    email: "",
    date: "",
    package: selectedPackage || "",
  });



  const quickReplies = [
    "I want help choosing a package",
    "What's included in Gold?",
    "Do you offer custom itineraries?",
    "I want to talk to a human",
  ];


  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const goFleet = params.get("goFleet");

    if (goFleet === "true") {
      navigate("/fleet", { replace: true });
    }
  }, [location, navigate]);


  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white font-dmsans">
      <Header />

      {/* ================= HERO / BREADCRUMB ================= */}
      <section className="py-20 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="uppercase tracking-[0.3em] text-xs mb-4 text-blue-400 font-semibold flex items-center justify-center gap-2"
          >
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-blue-400"></span>
            Pricing
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-blue-400"></span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-unna text-[36px] md:text-[48px] lg:text-[56px] mb-4 font-light bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
          >
            Choose the Perfect Plan for Your Yacht Adventures
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-sm md:text-base text-gray-300 leading-relaxed max-w-2xl mx-auto"
          >
            Transparent pricing, flexible packages, and premium experiences —
            pick the plan that fits your voyage.
          </motion.p>
        </motion.div>
      </section>

      {/* ================= FEATURED YACHTS ================= */}
      <section
        id="see-full-fleet"
        className="w-11/12 max-w-6xl mx-auto py-14"
      >

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          <h2 className="text-[28px] md:text-[36px] font-light">
            Featured Yachts
          </h2>
          <Link to="/fleet">
            <button className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl px-6 py-2 text-sm md:text-base hover:bg-white/20 transition">
              See Full Fleet
            </button>
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            { img: aquaHorizonImg, name: "Aqua Horizon", price: "$280 / day" },
            { img: oceanDreamImg, name: "Ocean Dream", price: "$150 / day" },
            { img: seaBreezeImg, name: "Sea Breeze", price: "$180 / day" },
          ].map((y, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.4 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl overflow-hidden flex flex-col"
            >
              <img
                src={y.img}
                alt={y.name}
                className="w-full h-52 object-cover"
              />
              <div className="p-5 flex flex-col gap-3 flex-1">
                <h3 className="text-xl">{y.name}</h3>
                <p className="text-sm text-gray-300">
                  Spacious, comfortable and ideal for unforgettable getaways on
                  the open sea.
                </p>
                <div className="mt-auto flex items-center justify-between">
                  <p className="text-lg font-semibold text-blue-400">
                    {y.price}
                  </p>
                  <Link to={`/fleet/${y.name.toLowerCase().replace(/\s+/g, "-")}`}>
                    <button className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white px-4 py-2 rounded-xl text-sm hover:scale-105 transition">
                      View Details
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= PRICING PLANS ================= */}
      <section className="bg-white/5 py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto mb-10">
          <p className="font-unna text-[16px] text-blue-400 tracking-[0.3em] mb-3">
            PRICING PLANS
          </p>
          <h2 className="text-[28px] md:text-[36px] mb-3 font-light">
            Flexible Packages for Every Voyage
          </h2>
          <p className="text-sm md:text-base text-gray-300">
            From casual day trips to ultra-luxury retreats, pick the level of
            comfort and service that matches your expectations.
          </p>
        </div>

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-6 justify-center">
          {/* Silver */}
          <motion.div
            whileHover={{ y: -8 }}
            className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl shadow-xl p-6 flex flex-col"
          >
            <h3 className="text-xl font-semibold mb-2">
              Silver Package
            </h3>
            <p className="text-sm text-gray-300 mb-4">
              Ideal for relaxed day trips with friends or family.
            </p>
            <div className="text-3xl font-bold text-blue-400 mb-4">
              $3,500
              <span className="text-base font-normal text-gray-400"> / day</span>
            </div>
            <ul className="text-left text-sm space-y-2 mb-4 flex-1 text-gray-300">
              <li>✔ Access to a selection of standard yachts</li>
              <li>✔ Essential onboard amenities</li>
              <li>✔ Standard professional crew</li>
            </ul>
            <p className="text-xs text-gray-400 mb-4 text-left">
              Best for: Casual outings and small gatherings.
            </p>
            <button
              onClick={() => setSelectedPackage("Silver")}
              className="bg-white/10 border border-white/20 text-white rounded-full px-6 py-2 text-sm hover:bg-white/20 transition mt-auto"
            >
              Choose Silver
            </button>

          </motion.div>

          {/* Gold */}
          <motion.div
            whileHover={{ y: -10 }}
            className="flex-1 bg-gradient-to-br from-[#007bff] to-[#0056b3] text-white rounded-xl shadow-2xl p-6 flex flex-col border border-blue-400"
          >
            <h3 className="text-xl font-semibold mb-2 text-yellow-300">
              Gold Package
            </h3>
            <p className="text-sm text-gray-100 mb-4">
              Perfect for celebrations, events, and premium experiences.
            </p>
            <div className="text-3xl font-bold mb-4">
              $5,500
              <span className="text-base font-normal text-gray-200"> / day</span>
            </div>
            <ul className="text-left text-sm space-y-2 mb-4 flex-1">
              <li>✔ Premium yachts with enhanced amenities</li>
              <li>✔ Professional crew and concierge</li>
              <li>✔ Semi-custom itineraries</li>
            </ul>
            <p className="text-xs text-gray-200 mb-4 text-left">
              Best for: Special occasions & corporate events.
            </p>
            <button
              onClick={() => setSelectedPackage("Gold")}
              className="bg-white text-[#0056b3] rounded-full px-6 py-2 text-sm hover:bg-gray-100 transition mt-auto"
            >
              Choose Gold
            </button>

          </motion.div>

          {/* Platinum */}
          <motion.div
            whileHover={{ y: -8 }}
            className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl shadow-xl p-6 flex flex-col"
          >
            <h3 className="text-xl font-semibold mb-2">
              Platinum Package
            </h3>
            <p className="text-sm text-gray-300 mb-4">
              Ultimate luxury for those who want the very best.
            </p>
            <div className="text-3xl font-bold text-blue-400 mb-4">
              $8,500
              <span className="text-base font-normal text-gray-400"> / day</span>
            </div>
            <ul className="text-left text-sm space-y-2 mb-4 flex-1 text-gray-300">
              <li>✔ Access to top-tier luxury yachts</li>
              <li>✔ VIP concierge and custom menus</li>
              <li>✔ Access to elite & private destinations</li>
            </ul>
            <p className="text-xs text-gray-400 mb-4 text-left">
              Best for: Executive retreats & high-end celebrations.
            </p>
            <button
              onClick={() => setSelectedPackage("Platinum")}
              className="bg-white/10 border border-white/20 text-white rounded-full px-6 py-2 text-sm hover:bg-white/20 transition mt-auto"
            >
              Choose Platinum
            </button>

          </motion.div>
        </div>
      </section>

      {/* ================= OUR HAPPY CLIENTS ================= */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <h2 className="text-[28px] md:text-[36px] font-light">
              Our Happy Clients
            </h2>
            <Link to="/reviews">
              <button className="bg-white/10 border border-white/20 text-white rounded-2xl px-6 py-2 text-sm md:text-base hover:bg-white/20 transition">
                See All Stories
              </button>
            </Link>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            {[client1Img, client2Img].map((img, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.03 }}
                className="relative flex-1 rounded-2xl overflow-hidden shadow-xl"
              >
                <img
                  src={img}
                  alt={`Client ${idx + 1}`}
                  className="w-full h-72 object-cover"
                />
                <div className="absolute inset-0 bg-black/50" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <h3 className="text-xl font-semibold">
                    {idx === 0 ? "Todd Schaefer" : "Dianna & Tom Goyette"}
                  </h3>
                  <p className="text-sm text-gray-200 mt-1">
                    Rating: 4.5 / 5
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONSULTATION CTA ================= */}
      <section className="py-14 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="md:w-1/2"
          >
            <h3 className="text-blue-400 text-xs md:text-sm tracking-[0.3em] uppercase mb-3">
              Schedule a Consultation
            </h3>
            <h2 className="text-[26px] md:text-[32px] mb-4 font-light">
              Not sure which package fits you best?
            </h2>
            <p className="text-sm md:text-base text-gray-300 mb-6">
              Talk to our team and we&apos;ll walk you through the options based
              on your group size, destination, and ideal experience.
            </p>
            <button
              onClick={() => setShowChatPopup(true)}
              className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-full px-8 py-3 text-sm md:text-base hover:scale-105 transition"
            >
              Talk to an Expert
            </button>

          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03 }}
            className="md:w-1/2"
          >
            <img
              src={consultationImg}
              alt="Consultation"
              className="w-full h-64 md:h-72 object-cover rounded-2xl shadow-xl"
            />
          </motion.div>
        </div>
      </section>
      {showChatPopup && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ y: 60, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative w-full max-w-lg bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-6 text-white flex flex-col"
          >
            {/* Close */}
            <button
              onClick={() => setShowChatPopup(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition"
            >
              ✕
            </button>

            {/* Header */}
            <div className="mb-4">
              <h2 className="text-[22px] font-light">Talk to an Expert</h2>
              <p className="text-sm text-gray-300">
                Live consultation • Average response ~1 min
              </p>
            </div>

            {/* Chat messages */}
            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-end gap-2 ${msg.from === "expert" ? "self-start" : "self-end"
                    }`}
                >
                  {/* Avatar for expert */}
                  {msg.from === "expert" && (
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-semibold">
                      A
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] px-4 py-2 rounded-xl text-sm
        ${msg.from === "expert"
                        ? "bg-white/20"
                        : "bg-blue-600"
                      }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

            </div>
            {isTyping && (
              <div className="text-xs text-gray-400 italic mb-2">
                Alex is typing…
              </div>
            )}
            <div className="flex flex-wrap gap-2 mb-3">
              {quickReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setChatMessages((prev) => [
                      ...prev,
                      { from: "user", text: reply },
                    ]);
                    setIsTyping(true);

                    setTimeout(() => {
                      setChatMessages((prev) => [
                        ...prev,
                        {
                          from: "expert",
                          text: "Great question! Let me explain that for you.",
                        },
                      ]);
                      setIsTyping(false);
                    }, 1000);
                  }}
                  className="text-xs px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition"
                >
                  {reply}
                </button>
              ))}
            </div>


            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;

                setChatMessages((prev) => [
                  ...prev,
                  { from: "user", text: chatInput },
                ]);

                setChatInput("");
                setIsTyping(true);

                setTimeout(() => {
                  setChatMessages((prev) => [
                    ...prev,
                    {
                      from: "expert",
                      text: "Thanks! I'm reviewing your request now 😊",
                    },
                  ]);
                  setIsTyping(false);
                }, 1200);

                setChatInput("");
              }}
              className="flex gap-2"
            >
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-[#007bff] to-[#0056b3] px-4 py-2 rounded-xl text-sm hover:scale-105 transition"
              >
                Send
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
      {selectedPackage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ y: 60, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative w-full max-w-xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-6 md:p-8 text-white"
          >
            {/* Close */}
            <button
              onClick={() => setSelectedPackage(null)}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition"
            >
              ✕
            </button>

            {/* Header */}
            <h2 className="text-[24px] font-light mb-1">
              {selectedPackage} Package
            </h2>
            <p className="text-sm text-gray-300 mb-4">
              A personalized yachting experience tailored to your needs.
            </p>

            {/* Highlights */}
            <div className="space-y-3 text-sm text-gray-200 mb-6">
              <p>✔ Yacht class matched to your group</p>
              <p>✔ Professional crew & onboard service</p>
              <p>✔ Flexible itinerary planning</p>
              {selectedPackage !== "Silver" && <p>✔ Enhanced concierge support</p>}
              {selectedPackage === "Platinum" && <p>✔ VIP destinations & priority access</p>}
            </div>

            {/* Trust note */}
            <p className="text-xs text-gray-400 mb-6">
              No payment required now • Free consultation included
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setSelectedPackage(null);     // close popup
                  setShowBookingForm(true);     // open booking form
                }}
                className="flex-1 bg-gradient-to-r from-[#007bff] to-[#0056b3] rounded-full py-3 text-sm hover:scale-[1.02] transition shadow-lg"
              >
                Continue with {selectedPackage}
              </button>


              <button
                onClick={() => {
                  setSelectedPackage(null);
                  setShowChatPopup(true);
                }}
                className="flex-1 bg-white/10 border border-white/20 rounded-full py-3 text-sm hover:bg-white/20 transition"
              >
                Talk to an Expert
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
      {showBookingForm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ y: 80, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative w-full max-w-xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-6 md:p-8 text-white"
          >
            {/* Close */}
            <button
              onClick={() => setShowBookingForm(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition"
            >
              ✕
            </button>

            {/* Header */}
            <h2 className="text-[24px] font-light mb-1">
              Book Your {selectedPackage || "Selected"} Experience
            </h2>
            <p className="text-sm text-gray-300 mb-6">
              Complete the details below and our team will confirm availability.
            </p>
            {bookingSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-4 rounded-xl bg-green-500/20 border border-green-400/30 text-green-200 text-sm text-center"
              >
                ✓ Booking request sent successfully!
              </motion.div>
            )}

            {/* Booking form (simple + professional) */}
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setBookingLoading(true);

                setTimeout(() => {
                  setBookingLoading(false);
                  setBookingSuccess(true);

                  setTimeout(() => {
                    setBookingSuccess(false);
                    setShowBookingForm(false);

                  }, 1500);
                }, 1200);
              }}
            >


              {/* Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="First Name"
                  className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none"
                />
              </div>

              {/* Email */}
              <input
                type="email"
                placeholder="Email"
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none"
              />

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="date"
                  className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white focus:outline-none"
                />
                <input
                  type="date"
                  className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white focus:outline-none"
                />
              </div>

              <select
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white focus:outline-none"
              >
                <option value="" style={{ backgroundColor: "#0b1c3d", color: "#ffffff" }}>
                  Select Payment Type
                </option>

                <option value="card" style={{ backgroundColor: "#0b1c3d", color: "#ffffff" }}>
                  Credit Card
                </option>

                <option value="paypal" style={{ backgroundColor: "#0b1c3d", color: "#ffffff" }}>
                  PayPal
                </option>
              </select>


              <button
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-[#007bff] to-[#0056b3] rounded-full py-3 text-sm hover:scale-[1.02] transition shadow-lg"
              >
                {bookingLoading ? "Processing..." : "Request Booking"}
              </button>

            </form>
          </motion.div>
        </motion.div>
      )
      }


      <Footer />
    </div >
  );
};

export default Pricing;