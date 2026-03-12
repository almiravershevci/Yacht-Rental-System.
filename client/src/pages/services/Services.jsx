import React, { useState } from "react";
import { motion } from "framer-motion";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";

import largeServiceImg from "../../assets/pictures/homePage/large-image.jpg";
import smallServiceImg from "../../assets/pictures/homePage/small-image.jpg";

import expertiseImg from "../../assets/pictures/aboutUs/ourExpertise.jpg";
import consultationImg from "../../assets/pictures/services/consultation.jpg";

const Services = () => {
  const [selectedAssistant, setSelectedAssistant] = useState(null);

  const [showConsultationPopup, setShowConsultationPopup] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [consultationSuccess, setConsultationSuccess] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);

  const assistants = [
    { name: "Customer Support", avatar: "CS" },
    { name: "Route Planner", avatar: "R" },
    { name: "Event Specialist", avatar: "E" },
  ];
  const assistantAvailability = {
    "Customer Support": ["10:00", "11:30", "16:30"],
    "Route Planner": ["11:30", "14:00"],
    "Event Specialist": ["10:00", "14:00", "16:30"],
  };



  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    membership: "",
  });

  const [errors, setErrors] = useState({});

  const [showMembershipForm, setShowMembershipForm] = useState(false);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (formData.phone.length < 8) {
      newErrors.phone = "Phone number is too short";
    }

    if (!formData.membership) {
      newErrors.membership = "Please select a membership";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // simulate API request
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);

      // auto close after success
      setTimeout(() => {
        setIsSuccess(false);
        setShowMembershipForm(false);
        setFormData({
          name: "",
          email: "",
          phone: "",
          membership: "",
        });
      }, 2000);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white font-dmsans">
      <Header />

      {/* ================= HERO ================= */}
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
            Services
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-blue-400"></span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-unna text-[36px] md:text-[48px] lg:text-[56px] mb-4 font-light bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
          >
            Premium Yachting Services Tailored to You
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-sm md:text-base text-gray-300 leading-relaxed max-w-2xl mx-auto"
          >
            From day charters to full-service luxury experiences, Yachtera has
            everything you need on and off the water.
          </motion.p>
        </motion.div>
      </section>

      {/* ================= MAIN SERVICE GRID ================= */}
      <section className="bg-white/5 py-16 px-4 md:px-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10 items-start">
          {/* Left image + statistic card */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative md:w-1/2 rounded-2xl overflow-hidden shadow-xl"
          >
            <img
              src={largeServiceImg}
              alt="Yachting service"
              className="w-full h-[320px] md:h-[420px] object-cover"
            />
            <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-xl rounded-xl p-3 flex flex-col gap-2 shadow-lg">
              <div className="w-32 h-24 rounded-md overflow-hidden">
                <img
                  src={smallServiceImg}
                  alt="Detail"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-md px-3 py-2 text-left">
                <h3 className="text-base font-semibold">1,200+</h3>
                <p className="text-xs">Successful Voyages</p>
              </div>
            </div>
          </motion.div>

          {/* Right: service cards */}
          <div className="md:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                title: "Yacht Charters",
                text: "Private charters with fully staffed crews, perfect for day trips and multi-day voyages.",
                icon: "🛥",
              },
              {
                title: "Event Hosting",
                text: "Host birthdays, engagements, or corporate events on board in a unique, luxurious setting.",
                icon: "🎉",
              },
              {
                title: "Custom Itineraries",
                text: "Work with our planners to design routes, activities, and stops tailored to your group.",
                icon: "🗺",

              },
              {
                title: "Membership & Club",
                text: "Enjoy priority booking, special rates, and exclusive member-only events.",
                icon: "⭐",
              },
            ].map((s, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ duration: 0.4 }}
                className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl shadow-xl p-5 text-left hover:shadow-2xl transition-all duration-300"

              >
                <motion.div
                  whileHover={{ rotate: 6, scale: 1.1 }}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-[#007bff] to-[#0056b3] flex items-center justify-center mb-3 shadow-lg shadow-blue-500/30"
                >
                  <span className="text-lg">{s.icon}</span>
                </motion.div>

                <h4 className="text-lg font-semibold mb-2">{s.title}</h4>
                <p className="text-sm text-gray-300">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= OUR EXPERTISE ================= */}
      <section className="py-16 px-4 md:px-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="md:w-1/2 flex flex-col"
          >
            <h4 className="text-blue-400 text-xs md:text-sm tracking-[0.3em] uppercase">
              Our Expertise
            </h4>
            <h2 className="text-[28px] md:text-[36px] mt-3 mb-4 font-light">
              Your Trusted Partner for Every Kind of Voyage
            </h2>
            <p className="text-sm md:text-base text-gray-300 mb-6">
              Whether you&apos;re new to yachting or a seasoned traveler, our
              team guides you through every decision — from selecting the yacht
              to planning the smallest onboard details.
            </p>

            <div className="space-y-5">
              {[
                { label: "Trip Planning & Logistics", value: 95 },
                { label: "Onboard Service Quality", value: 98 },
                { label: "Exclusive Destinations Access", value: 90 },
              ].map((bar, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{bar.label}</span>
                    <span className="text-blue-400">{bar.value}%</span>
                  </div>
                  <div className="w-full h-3 bg-white/20 rounded-full">
                    <div
                      className="h-3 bg-blue-600 rounded-full"
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="md:w-1/2"
          >
            <img
              src={expertiseImg}
              alt="Expertise"
              className="w-full h-[320px] md:h-[420px] object-cover rounded-[40px] shadow-xl"
            />
          </motion.div>
        </div>
      </section>

      {/* MEMBERSHIP BENEFITS */}
      <section className="relative py-16 px-4 overflow-hidden">
        {/* background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713]" />
        <div className="absolute inset-0 bg-blue-500/10 blur-3xl" />

        <div className="relative max-w-6xl mx-auto flex flex-col md:flex-row gap-10 items-center">
          {/* Left glass card */}
          <div className="md:w-1/2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 md:p-8 shadow-2xl">
            <h2 className="text-[22px] md:text-[26px] mb-4 font-light text-white">
              Yachtera&apos;s Exclusive Member Benefits
            </h2>

            <div className="flex flex-col sm:flex-row gap-10 text-sm text-gray-200">
              <div className="space-y-3">
                <p>✔ Priority Booking</p>
                <p>✔ Discounted Rates</p>
                <p>✔ VIP Events</p>
              </div>
              <div className="space-y-3">
                <p>✔ Member-only Experiences</p>
                <p>✔ Access to Premium Yachts</p>
                <p>✔ Dedicated Concierge</p>
              </div>
            </div>
          </div>

          {/* Right text */}
          <div className="md:w-1/2 flex flex-col gap-4">
            <h1 className="text-[28px] md:text-[34px] font-light text-white">
              Experience the Perks of Membership
            </h1>

            <p className="text-sm md:text-base text-gray-300 max-w-xl">
              Join the Yachtera Club and unlock benefits that go beyond a single
              charter. Enjoy special pricing, early access to new routes, and
              events curated exclusively for members.
            </p>

            <button
              onClick={() => setShowMembershipForm(true)}
              className="mt-2 w-max bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-full px-8 py-3 text-sm md:text-base hover:scale-105 transition shadow-lg shadow-blue-500/30">
              Become a Member
            </button>
          </div>
        </div>
      </section>


      {/* ================= CONSULTATION ================= */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="md:w-1/2 flex flex-col gap-4"
          >
            <h3 className="text-blue-400 text-xs md:text-sm tracking-[0.3em] uppercase">
              Schedule a Consultation
            </h3>
            <h1 className="text-[28px] md:text-[36px] font-light">
              Let&apos;s Plan Your Dream Voyage Together
            </h1>
            <p className="text-sm md:text-base text-gray-300">
              Aenean et faucibus libero. Proin non orci augue. Praesent
              sollicitudin convallis nunc vehicula feugiat.
            </p>
            <div className="flex flex-col sm:flex-row gap-5 text-sm text-gray-300">
              <div className="space-y-2">
                <p>✔ Personalized Guidance</p>
                <p>✔ Expert Advice</p>
              </div>
              <div className="space-y-2">
                <p>✔ Customized Itineraries</p>
                <p>✔ Access to Exclusive Deals</p>
              </div>
            </div>
            <button
              onClick={() => setShowConsultationPopup(true)}
              className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-full px-8 py-3 text-sm md:text-base w-max hover:scale-105 transition mt-2"
            >
              Schedule Now
            </button>

          </motion.div>

          <motion.div
            whileHover={{ scale: 1.03 }}
            className="md:w-1/2"
          >
            <img
              src={consultationImg}
              alt="Consultation"
              className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-xl"
            />
          </motion.div>
        </div>
      </section>
      {/* ================= MEMBERSHIP FORM OVERLAY ================= */}
      {showMembershipForm && (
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
            {/* Close button */}
            <button
              onClick={() => setShowMembershipForm(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition"
            >
              ✕
            </button>

            <h2 className="text-[22px] md:text-[26px] font-light mb-2">
              Become a Yachtera Member
            </h2>
            <p className="text-sm text-gray-300 mb-6">
              Fill in your primary information and our concierge team will contact you shortly.
            </p>
            {isSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-4 rounded-xl bg-green-500/20 border border-green-400/30 text-green-200 text-sm text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-2xl mb-1"
                >
                  ✓
                </motion.div>
                Membership request sent successfully!
              </motion.div>
            )}


            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                type="text"
                placeholder="Full Name"
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              {errors.name && <p className="text-xs text-red-400">{errors.name}</p>}


              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                placeholder="Email Address"
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}


              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                type="tel"
                placeholder="Phone Number"
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              {errors.phone && <p className="text-xs text-red-400">{errors.phone}</p>}


              <select
                name="membership"
                value={formData.membership}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="" className="bg-[#020713] text-gray-400">Preferred Membership</option>
                <option value="Silver" className="bg-[#020713] text-white">Silver</option>
                <option value="Gold" className="bg-[#020713] text-white">Gold</option>
                <option value="Platinum" className="bg-[#020713] text-white">Platinum</option>
              </select>
              {errors.membership && (
                <p className="text-xs text-red-400">{errors.membership}</p>
              )}


              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full mt-4 rounded-full py-3 text-sm md:text-base transition shadow-lg shadow-blue-500/30
    ${isSubmitting
                    ? "bg-blue-500/40 cursor-not-allowed"
                    : "bg-gradient-to-r from-[#007bff] to-[#0056b3] hover:scale-[1.02]"
                  }
  `}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full"
                    />
                    Processing...
                  </span>
                ) : (
                  "Submit Membership Request"
                )}
              </button>

            </form>
          </motion.div>
        </motion.div>
      )}
      {/* ================= CONSULTATION POPUP ================= */}
      {showConsultationPopup && (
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
            className="relative w-full max-w-2xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-6 md:p-8 text-white"
          >
            {/* Close */}
            <button
              onClick={() => setShowConsultationPopup(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition"
            >
              ✕
            </button>

            <h2 className="text-[22px] md:text-[26px] font-light mb-2">
              Schedule a Private Consultation
            </h2>
            <p className="text-sm text-gray-300 mb-6">
              Choose your preferred assistant and an available time slot.
            </p>
            <div className="mb-6">
              <p className="text-sm mb-2 text-blue-400">Choose a Day</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`rounded-xl py-2 text-sm transition
          ${selectedDay === day
                        ? "bg-blue-600"
                        : "bg-white/10 hover:bg-white/20"
                      }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>


            {consultationSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 rounded-xl bg-green-500/20 border border-green-400/30 text-green-200 text-sm text-center"
              >
                ✓ Consultation scheduled successfully!
              </motion.div>
            )}

            {/* Assistants */}
            <div className="mb-6">
              <p className="text-sm mb-2 text-blue-400">Our Assistants</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {assistants.map((a) => (
                  <div
                    key={a.name}
                    onClick={() => setSelectedAssistant(a.name)}
                    className={`rounded-xl p-4 text-sm transition cursor-pointer border flex flex-col items-center gap-2
        ${selectedAssistant === a.name
                        ? "bg-blue-600 border-blue-400 text-white"
                        : "bg-white/10 border-white/20 hover:bg-white/20"
                      }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-black/30 flex items-center justify-center text-lg font-semibold">
                      {a.avatar}
                    </div>
                    {a.name}
                  </div>
                ))}
              </div>




            </div>

            {/* Time Slots */}
            <div className="mb-6">
              <p className="text-sm mb-2 text-blue-400">Available Time Slots</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(assistantAvailability[selectedAssistant] || []).map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedSlot(time)}
                    className={`rounded-xl py-2 text-sm transition
        ${selectedSlot === time
                        ? "bg-blue-600"
                        : "bg-white/10 hover:bg-white/20"
                      }`}
                  >
                    {time}
                  </button>
                ))}

                {!selectedAssistant && (
                  <p className="col-span-full text-xs text-gray-400">
                    Select an assistant to see available slots
                  </p>
                )}
              </div>

            </div>

            {/* Confirm */}
            <button
              onClick={() => {
                if (!selectedDay || !selectedAssistant || !selectedSlot) return;

                setConsultationSuccess(true);

                setTimeout(() => {
                  setConsultationSuccess(false);
                  setShowConsultationPopup(false);
                  setSelectedSlot(null);
                  setSelectedAssistant(null);
                  setSelectedDay(null);
                }, 1800);
              }}
              className="w-full bg-gradient-to-r from-[#007bff] to-[#0056b3] rounded-full py-3 text-sm md:text-base hover:scale-[1.02] transition shadow-lg shadow-blue-500/30"
            >
              Confirm Consultation
            </button>

          </motion.div>
        </motion.div>
      )
      }

      <Footer />
    </div >
  );
};

export default Services;