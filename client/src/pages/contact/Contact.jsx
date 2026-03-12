import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Mail, MapPin, Clock, Send, ChevronDown } from "lucide-react";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";

const Contact = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [openFAQ, setOpenFAQ] = useState(null);

  const toggleFAQ = (id) => {
    setOpenFAQ(openFAQ === id ? null : id);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { firstName, lastName, email, phone, message } = form;

    if (!firstName.trim()) {
      setError("Please enter your first name.");
      return;
    }
    if (!lastName.trim()) {
      setError("Please enter your last name.");
      return;
    }
    if (!email.trim()) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phone.trim() || phone.length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!message.trim()) {
      setError("Please type your message.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const { contactService } = await import("../../services/contactService");
      await contactService.createContact({
        firstName,
        lastName,
        email,
        phone,
        message,
      });

      setSuccess(true);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        message: "",
      });

      // Hide success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGetDirections = () => {
    const mapsUrl =
      "https://www.google.com/maps/dir/?api=1&destination=Port+Hercules+Monaco";
    window.open(mapsUrl, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white font-dmsans relative overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-20 left-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
        />
      </div>

      <Header />

      {/* ================= HERO ================= */}
      <section className="py-20 px-4 text-center relative z-10">
        <div className="max-w-3xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="uppercase tracking-[0.3em] text-xs mb-4 text-blue-400 font-semibold flex items-center justify-center gap-2"
          >
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-blue-400"></span>
            Contact Us
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-blue-400"></span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="font-unna text-[36px] md:text-[48px] lg:text-[56px] mb-4 font-light bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
          >
            Get in Touch With Our Team
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-sm md:text-base text-gray-300 leading-relaxed max-w-2xl mx-auto"
          >
            Contact us today and let us take care of every detail, ensuring a seamless and luxurious journey from start to finish.
          </motion.p>
        </div>
      </section>

      {/* ================= GET IN TOUCH + FORM ================= */}
      <section className="py-16 px-4 md:px-10 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="md:w-1/2"
          >
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-[28px] md:text-[36px] lg:text-[42px] mb-6 font-light bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent"
            >
              Get in touch with our team
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-gray-300 mb-8 leading-relaxed text-base"
            >
              Have questions about bookings, destinations, or memberships? Send
              us a message and we'll respond as soon as possible.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-8"
            >
              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex-1"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-xl">
                    <Phone size={20} className="text-blue-400" />
                  </div>
                  <h3 className="text-sm font-semibold tracking-wide text-blue-400 uppercase">
                    Phone
                  </h3>
                </div>
                <div className="space-y-2 pl-12">
                  <motion.a
                    href="tel:18562562896"
                    whileHover={{ x: 4 }}
                    className="block text-gray-300 text-sm hover:text-blue-400 transition-colors"
                  >
                    1-856-256-2896 x972
                  </motion.a>
                  <motion.a
                    href="tel:18562562896"
                    whileHover={{ x: 4 }}
                    className="block text-gray-300 text-sm hover:text-blue-400 transition-colors"
                  >
                    1-856-256-2896 x874
                  </motion.a>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex-1"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-xl">
                    <Mail size={20} className="text-blue-400" />
                  </div>
                  <h3 className="text-sm font-semibold tracking-wide text-blue-400 uppercase">
                    Email
                  </h3>
                </div>
                <div className="space-y-2 pl-12">
                  <motion.a
                    href="mailto:support@yachtera.com"
                    whileHover={{ x: 4 }}
                    className="block text-gray-300 text-sm hover:text-blue-400 transition-colors"
                  >
                    support@yachtera.com
                  </motion.a>
                  <motion.a
                    href="mailto:office@yachtera.com"
                    whileHover={{ x: 4 }}
                    className="block text-gray-300 text-sm hover:text-blue-400 transition-colors"
                  >
                    office@yachtera.com
                  </motion.a>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="md:w-1/2"
            id="contact-form"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              onSubmit={handleSubmit}
              className="bg-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden group"
            >
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm mb-4"
                >
                  {error}
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-green-500/20 border border-green-500/50 text-green-400 px-4 py-3 rounded-xl text-sm mb-4"
                >
                  ✓ Your message has been sent successfully! We'll get back to you soon.
                </motion.div>
              )}
              {/* Animated background pattern */}
              <motion.div
                animate={{
                  backgroundPosition: ["0% 0%", "100% 100%"],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "linear",
                }}
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                  backgroundSize: "30px 30px",
                }}
              />

              {/* Animated border glow */}
              <motion.div
                className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent)",
                }}
                animate={{
                  backgroundPosition: ["200% 0", "-200% 0"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />

              <div className="relative z-10">
                <div className="flex gap-4">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex-1"
                  >
                    <input
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      className="w-full px-5 py-3.5 rounded-xl bg-black/40 backdrop-blur-sm border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-black/60 focus:outline-none transition-all duration-300"
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="flex-1"
                  >
                    <input
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      className="w-full px-5 py-3.5 rounded-xl bg-black/40 backdrop-blur-sm border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-black/60 focus:outline-none transition-all duration-300"
                    />
                  </motion.div>
                </div>

                <div className="flex gap-4 mt-4">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex-1"
                  >
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Email"
                      className="w-full px-5 py-3.5 rounded-xl bg-black/40 backdrop-blur-sm border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-black/60 focus:outline-none transition-all duration-300"
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.65 }}
                    className="flex-1"
                  >
                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Phone"
                      className="w-full px-5 py-3.5 rounded-xl bg-black/40 backdrop-blur-sm border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-black/60 focus:outline-none transition-all duration-300"
                    />
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mt-4"
                >
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Your message..."
                    rows={5}
                    className="w-full px-5 py-3.5 rounded-xl bg-black/40 backdrop-blur-sm border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-black/60 focus:outline-none transition-all duration-300 resize-none"
                  />
                </motion.div>

                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  whileHover={!loading ? {
                    scale: 1.05,
                    boxShadow: "0 20px 40px rgba(0, 123, 255, 0.4)",
                  } : {}}
                  whileTap={!loading ? { scale: 0.98 } : {}}
                  type="submit"
                  disabled={loading}
                  className="mt-6 w-full bg-gradient-to-r from-[#007bff] via-[#0066cc] to-[#0056b3] text-white rounded-xl px-10 py-4 font-semibold shadow-xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 relative overflow-hidden group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Send size={18} />
                    {loading ? "Sending..." : "Send Message"}
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-[#0099ff] via-[#007bff] to-[#0066cc] opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.6 }}
                  />
                </motion.button>
              </div>
            </motion.form>
          </motion.div>
        </div>
      </section>

      {/* ================= VISIT OFFICE ================= */}
      <section className="bg-white/5 backdrop-blur-xl py-16 px-4 md:px-10 relative z-10 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:w-3/5"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-xl">
                <MapPin size={24} className="text-blue-400" />
              </div>
              <motion.h2
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-[26px] md:text-[32px] lg:text-[38px] font-light bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent"
              >
                Visit Our Office
              </motion.h2>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-gray-300 mb-8 max-w-md leading-relaxed text-base"
            >
              Eget lorem mattis amet elementum. Aliquet elementum amet nascetur
              cras at arcu cras eget.
            </motion.p>
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              onClick={handleGetDirections}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 20px 40px rgba(0, 123, 255, 0.4)",
              }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-r from-[#007bff] via-[#0066cc] to-[#0056b3] text-white rounded-xl px-8 py-3.5 font-semibold shadow-xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 relative overflow-hidden group/btn"
            >
              <span className="relative z-10 flex items-center gap-2">
                <MapPin size={18} />
                Get Directions
              </span>
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-[#0099ff] via-[#007bff] to-[#0066cc] opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.6 }}
              />
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ scale: 1.02, y: -4 }}
            className="md:w-2/5 bg-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-7 shadow-2xl relative overflow-hidden group"
          >
            {/* Animated background pattern */}
            <motion.div
              animate={{
                backgroundPosition: ["0% 0%", "100% 100%"],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "linear",
              }}
              className="absolute inset-0 opacity-[0.02]"
              style={{
                backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                backgroundSize: "25px 25px",
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/20 rounded-xl">
                  <Clock size={20} className="text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold">Business Hours</h3>
              </div>
              <div className="space-y-4 text-sm text-gray-300">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="flex justify-between items-center py-2"
                >
                  <p>Monday – Friday</p>
                  <p className="text-white font-medium">9am – 5pm</p>
                </motion.div>
                <hr className="border-white/10" />
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.35 }}
                  className="flex justify-between items-center py-2"
                >
                  <p>Saturdays</p>
                  <p className="text-white font-medium">11am – 5pm</p>
                </motion.div>
                <hr className="border-white/10" />
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 }}
                  className="flex justify-between items-center py-2"
                >
                  <p>Sundays</p>
                  <p className="text-white font-medium">9am – 3pm</p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="py-16 px-4 md:px-10 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-12">
          {/* Booking FAQ */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:w-1/2"
          >
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-xl md:text-2xl mb-6 font-light bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent"
            >
              Booking & Reservations
            </motion.h2>

            {[
              {
                id: "b1",
                q: "How do I book a yacht with Yachtera?",
                a: "You can send us an enquiry through the contact form, call our support team, or book directly via our platform.",
              },
              {
                id: "b2",
                q: "Can I modify my booking after it's confirmed?",
                a: "Yes, modifications are possible depending on availability.",
              },
              {
                id: "b3",
                q: "What is the cancellation policy?",
                a: "Cancellation terms depend on the yacht and season.",
              },
              {
                id: "b4",
                q: "Are there additional fees I should know about?",
                a: "Fuel, crew gratuities, and optional services may apply.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                onClick={() => toggleFAQ(item.id)}
                whileHover={{ x: 4 }}
                className="cursor-pointer bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-5 mb-4 transition-all duration-300 hover:bg-white/10 hover:border-blue-500/30 group"
              >
                <div className="flex justify-between items-center">
                  <p className="text-blue-400 font-medium pr-4 group-hover:text-blue-300 transition-colors">
                    {item.q}
                  </p>
                  <motion.div
                    animate={{
                      rotate: openFAQ === item.id ? 45 : 0,
                      scale: openFAQ === item.id ? 1.1 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30"
                  >
                    <span className="text-blue-400 text-xl font-bold">+</span>
                  </motion.div>
                </div>

                <AnimatePresence>
                  {openFAQ === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="text-gray-300 text-sm leading-relaxed mt-4 pt-4 border-t border-white/10">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>

          {/* Onboard FAQ */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="md:w-1/2"
          >
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-xl md:text-2xl mb-6 font-light bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent"
            >
              Onboard Experience
            </motion.h2>

            {[
              {
                id: "o1",
                q: "What amenities are included on the yacht?",
                a: "Lounges, cabins, bathrooms, sound systems, and water equipment are included on most yachts.",
              },
              {
                id: "o2",
                q: "Are meals included in the charter?",
                a: "Meal options depend on the yacht and package selected.",
              },
              {
                id: "o3",
                q: "Can I bring my own food and drinks?",
                a: "Yes, most yachts allow personal food and beverages.",
              },
              {
                id: "o4",
                q: "Is Wi-Fi available on the yacht?",
                a: "Wi-Fi availability depends on the yacht and sailing region.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + idx * 0.1 }}
                onClick={() => toggleFAQ(item.id)}
                whileHover={{ x: 4 }}
                className="cursor-pointer bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-5 mb-4 transition-all duration-300 hover:bg-white/10 hover:border-blue-500/30 group"
              >
                <div className="flex justify-between items-center">
                  <p className="text-blue-400 font-medium pr-4 group-hover:text-blue-300 transition-colors">
                    {item.q}
                  </p>
                  <motion.div
                    animate={{
                      rotate: openFAQ === item.id ? 45 : 0,
                      scale: openFAQ === item.id ? 1.1 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30"
                  >
                    <span className="text-blue-400 text-xl font-bold">+</span>
                  </motion.div>
                </div>

                <AnimatePresence>
                  {openFAQ === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="text-gray-300 text-sm leading-relaxed mt-4 pt-4 border-t border-white/10">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;