import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import { yachtService } from "../../services/yachtService";

// Hero & about assets
import seaIntroImg from "../../assets/pictures/homePage/sea_image_for_intro.webp";
import mapLocationIcon from "../../assets/pictures/homePage/map-location-svgrepo-com.svg";
import introTopRightIcon from "../../assets/pictures/homePage/icon_intro.png";

import logoClient1 from "../../assets/pictures/homePage/Logo_Client1.png";
import logoClient2 from "../../assets/pictures/homePage/Logo_Client2.png";
import logoClient3 from "../../assets/pictures/homePage/Logo_Client3.png";
import logoClient4 from "../../assets/pictures/homePage/Logo_Client4.png";
import logoClient5 from "../../assets/pictures/homePage/Logo_Client5.png";

import cropIcon from "../../assets/pictures/homePage/crop.png";
import usersIcon from "../../assets/pictures/homePage/users.png";
import crewIcon from "../../assets/pictures/homePage/Vector.png";

// Gallery
import gallery1 from "../../assets/pictures/homePage/yacht_gallery1.webp";
import gallery2 from "../../assets/pictures/homePage/yacht_gallery2.webp";
import gallery3 from "../../assets/pictures/homePage/yacht_gallery3.webp";

const Homepage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const [featuredYachts, setFeaturedYachts] = useState([]);
  const [yachtsLoading, setYachtsLoading] = useState(true);

  const yachtCountries = [
    { label: "Monaco", slug: "monaco" },
    { label: "Greece", slug: "greece" },
    { label: "Croatia", slug: "croatia" },
    { label: "Egypt", slug: "egypt" },
  ];


  useEffect(() => {
    const scrollTarget = sessionStorage.getItem("scrollTo");

    if (location.pathname === "/" && scrollTarget) {
      const section = document.getElementById(scrollTarget);

      if (section) {
        setTimeout(() => {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 100);
      }

      sessionStorage.removeItem("scrollTo");
    }
  }, [location.pathname]);

  // Fetch featured yachts (limit to 3) - one per model/kind
  useEffect(() => {
    const fetchFeaturedYachts = async () => {
      try {
        setYachtsLoading(true);
        // Use getYachtModels() to get only one yacht per kind/model
        const response = await yachtService.getYachtModels();
        // API might return { yachts: [...] } or just an array
        const yachtData = Array.isArray(response) ? response : (response.yachts || response.data || []);
        // Filter only available yachts and limit to 3 (already one per model)
        const availableYachts = yachtData
          .filter(y => y.status === "AVAILABLE" && !y.isDeleted)
          .slice(0, 3);
        setFeaturedYachts(availableYachts);
      } catch (err) {
        console.error("Error fetching featured yachts:", err);
        setFeaturedYachts([]);
      } finally {
        setYachtsLoading(false);
      }
    };

    fetchFeaturedYachts();
  }, []);

  const goToFleetSection = () => {
    navigate("/about-us#our-fleet");
  };

  const slides = [gallery1, gallery2, gallery3, gallery1, gallery2, gallery3];

  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const goToSlide = (idx) => setCurrentSlide(idx);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white overflow-hidden">
      <Header />

      {/* ================= HERO / INTRO ================= */}
      <section className="py-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-11/12 max-w-6xl mx-auto flex flex-col md:flex-row gap-12"
        >
          {/* Left */}
          <div className="md:w-[45%] space-y-6">
            <p className="tracking-[0.35em] text-sm text-blue-400">
              YACHT CLUB & BOAT RENTAL
            </p>
            <h1 className="text-5xl md:text-6xl font-light leading-tight">
              Discover the Freedom of the Open Sea
            </h1>
            <p className="text-gray-300 leading-relaxed">
              Browse our premium fleet, reserve your yacht with ease, and enjoy a seamless booking experience.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate("/discover-more")}
              className="px-10 py-4 rounded-full bg-gradient-to-r from-[#007bff] to-[#0056b3] shadow-lg shadow-blue-500/30"
            >
              Discover more
            </motion.button>
          </div>

          {/* Right */}
          <div className="md:w-[45%] flex flex-col gap-6">
            {/* Image card */}
            <motion.div
              whileHover={{ scale: 1.03 }}
              className="relative h-72 rounded-3xl overflow-hidden bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <img
                src={seaIntroImg}
                alt="Sea"
                className="w-full h-full object-cover"
              />

              <span className="absolute top-4 left-4 bg-blue-600 text-xs px-4 py-1 rounded-full">
                30% off
              </span>


            </motion.div>

            {/* Booking form */}
            <motion.form
              whileHover={{ scale: 1.01 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 space-y-4 shadow-xl"
              onSubmit={(e) => {
                e.preventDefault();

                if (!selectedCountry || !fromDate || !toDate) {
                  setFormError("Please select location and dates to continue.");
                  return;
                }

                setFormError("");
                navigate(
                  `/fleet?country=${selectedCountry}&from=${fromDate}&to=${toDate}`
                );
              }}


            >
              <div>
                <label className="text-sm text-gray-300">Location</label>
                <select
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e.target.value);
                  }}

                  className="w-full mt-1 px-4 py-2 rounded-lg bg-[#0a1f44] border border-[#1f2937] text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                >
                  <option value="" className="bg-[#0a1f44] text-gray-400">
                    Choose Your Destination
                  </option>
                  {yachtCountries.map((c) => (
                    <option key={c.slug} value={c.slug} className="bg-[#0a1f44] text-white">
                      {c.label}
                    </option>
                  ))}
                </select>

              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-300">From</label>
                  <motion.input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    onFocus={(e) => {
                      e.target.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{
                      scale: 1.03,
                      boxShadow: "0 0 0 2px rgba(59,130,246,0.6)",
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="w-full mt-1 mb-6 px-4 py-2 rounded-lg bg-[#0a1f44] border border-[#1f2937] text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                  />


                </div>
                <div>
                  <label className="text-sm text-gray-300">To</label>
                  <motion.input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    onFocus={(e) => {
                      e.target.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{
                      scale: 1.03,
                      boxShadow: "0 0 0 2px rgba(59,130,246,0.6)",
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="w-full mt-1 mb-6 px-4 py-2 rounded-lg bg-[#0a1f44] border border-[#1f2937] text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                  />


                </div>
              </div>
              {formError && (
                <p className="text-sm text-red-400 text-center">
                  {formError}
                </p>
              )}

              <button className="w-full py-3 rounded-xl bg-gradient-to-r from-[#007bff] to-[#0056b3] shadow-lg shadow-blue-500/30">
                Book Now
              </button>
            </motion.form>
          </div>
        </motion.div>
      </section>

      {/* ================= ABOUT / LOGOS ================= */}
      <section className="py-20">
        <div className="w-11/12 max-w-6xl mx-auto flex flex-col md:flex-row gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="md:w-[45%] space-y-4"
          >
            <p className="tracking-[0.3em] text-blue-400 text-sm">ABOUT US</p>
            <h2 className="text-4xl font-light">
              Yachtera: Your Trusted Sailing Partner
            </h2>
            <p className="text-gray-300">
              Whether it's a luxurious getaway or a thrilling adventure, our
              yachts are curated for excellence.
            </p>
          </motion.div>

          <div className="md:w-[45%] grid grid-cols-3 gap-6 place-items-center">
            {[
              logoClient1,
              logoClient2,
              logoClient3,
              logoClient4,
              logoClient5,
            ].map((logo, i) => (
              <motion.img
                key={i}
                src={logo}
                whileHover={{ scale: 1.1 }}
                className="w-20 opacity-80 hover:opacity-100 transition"
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================= BLUE SEPARATOR ================= */}
      <div className="w-[98vw] h-24 mx-auto bg-gradient-to-r from-[#020713] via-[#0b1c3d] to-[#020713] relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-500/10 blur-3xl" />
      </div>


      {/* ================= FEATURED YACHTS ================= */}
      <section id="featured-yachts" className="py-20">
        <div className="w-11/12 max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-4xl font-light">Featured Yachts</h2>
            <Link to="/fleet">
              <button className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 transition">
                See All
              </button>
            </Link>
          </div>

          {yachtsLoading ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-xl animate-pulse">
                  <div className="h-56 w-full bg-gray-700" />
                  <div className="p-6 space-y-4">
                    <div className="h-6 bg-gray-700 rounded w-3/4" />
                    <div className="flex gap-4">
                      <div className="h-4 bg-gray-700 rounded w-20" />
                      <div className="h-4 bg-gray-700 rounded w-20" />
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="h-5 bg-gray-700 rounded w-24" />
                      <div className="h-8 bg-gray-700 rounded w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : featuredYachts.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8">
              {featuredYachts.map((yacht) => {
                // Helper to get yacht image URL (Cloudinary or fallback)
                const getYachtImage = (yacht) => {
                  if (yacht.imageUrl) return yacht.imageUrl;
                  // Fallback placeholder if no image
                  return "https://via.placeholder.com/400x300?text=Yacht+Image";
                };

                // Helper to generate slug from yacht name or use ID
                const getYachtSlug = (yacht) => {
                  if (yacht.id) return yacht.id.toString();
                  return yacht.name?.toLowerCase().replace(/\s+/g, "-") || "";
                };

                return (
                  <motion.div
                    key={yacht.id || yacht.name}
                    whileHover={{ y: -10 }}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-xl"
                  >
                    <img 
                      src={getYachtImage(yacht)} 
                      alt={yacht.name}
                      className="h-56 w-full object-cover"
                      onError={(e) => {
                        // Fallback to placeholder on image load error
                        e.target.src = "https://via.placeholder.com/400x300?text=Yacht+Image";
                      }}
                    />
                    <div className="p-6 space-y-4">
                      <h3 className="text-2xl">{yacht.name}</h3>
                      <div className="flex gap-4 text-sm text-gray-300">
                        <span className="flex items-center gap-1">
                          <img src={usersIcon} className="w-4" alt="Capacity" />
                          {yacht.capacity || 6} Guests
                        </span>
                        <span className="flex items-center gap-1">
                          <img src={cropIcon} className="w-4" alt="Location" />
                          {yacht.location ? yacht.location.charAt(0).toUpperCase() + yacht.location.slice(1) : "Monaco"}
                        </span>
                        {yacht.type && (
                          <span className="flex items-center gap-1">
                            <img src={crewIcon} className="w-4" alt="Type" />
                            {yacht.type}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-blue-400 font-semibold">
                          ${yacht.price || 0} /day
                        </p>
                        <Link
                          to={`/fleet/${getYachtSlug(yacht)}`}
                          onClick={() => {
                            sessionStorage.setItem("scrollTo", "featured-yachts");
                          }}
                        >
                          <button className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 transition">
                            Book Now
                          </button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p>No yachts available at the moment. Check back later!</p>
            </div>
          )}
        </div>
      </section >

      {/* ================= WHY CHOOSE US ================= */}
      <section className="bg-white/5 py-20">
        <div className="w-11/12 max-w-6xl mx-auto text-center mb-12">
          <p className="tracking-[0.3em] text-blue-400 text-xs mb-2">
            WHY CHOOSE US
          </p>
          <h2 className="text-4xl font-light">
            A Seamless Yachting Experience
          </h2>
        </div>

        <div className="w-11/12 max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Curated Fleet",
              text: "Only modern, carefully inspected yachts make it into our portfolio.",
              icon: "⚓",
            },
            {
              title: "Expert Crew",
              text: "Experienced captains and staff focused on safety and discretion.",
              icon: "👨‍✈️",
            },
            {
              title: "Tailored Journeys",
              text: "Each voyage is customized around your preferences.",
              icon: "🧭",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -10 }}
              transition={{ duration: 0.6 }}
              className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-xl"
            >
              <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 mb-4 flex items-center justify-center">
                <span className="text-xl">{item.icon}</span>
              </div>

              <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-gray-300">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </section>




      {/* ================= HOW IT WORKS ================= */}
      < section className="py-20" >
        <div className="w-11/12 max-w-6xl mx-auto text-center mb-12">
          <p className="tracking-[0.3em] text-blue-400 text-xs mb-2">
            HOW IT WORKS
          </p>
          <h2 className="text-4xl font-light">
            Your Yachting Experience in 3 Steps
          </h2>
        </div>

        <div className="w-11/12 max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Browse Our Fleet",
              text: "Explore yachts by size, style, and amenities.",
            },
            {
              step: "02",
              title: "Choose Destination",
              text: "Mediterranean, Caribbean, or hidden gems.",
            },
            {
              step: "03",
              title: "Enjoy Your Voyage",
              text: "Relax while our crew handles everything.",
            },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -12, scale: 1.03 }}
              transition={{ type: "spring", stiffness: 120 }}
              className="space-y-4 p-4 rounded-2xl hover:bg-white/5 transition-all duration-500"
            >
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 0px #3b82f6",
                    "0 0 20px #3b82f6",
                    "0 0 0px #3b82f6",
                  ],
                }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center text-lg font-bold"
              >
                <span className="relative">{s.step}</span>
              </motion.div>

              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="text-sm text-gray-300">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>


      {/* ================= SLIDER ================= */}
      <section className="py-20" >
        <h2 className="text-3xl font-light pl-[10%]">More Yachts</h2>

        <div className="max-w-4xl mx-auto relative mt-8">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentSlide}
              src={slides[currentSlide]}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="rounded-xl w-full"
            />
          </AnimatePresence>

          <button
            onClick={prevSlide}
            className="absolute top-1/2 left-3 -translate-y-1/2 bg-black/50 px-3 py-2 rounded-full"
          >
            ❮
          </button>
          <button
            onClick={nextSlide}
            className="absolute top-1/2 right-3 -translate-y-1/2 bg-black/50 px-3 py-2 rounded-full"
          >
            ❯
          </button>
        </div>

        <div className="flex justify-center gap-2 mt-4">
          {slides.map((_, idx) => (
            <span
              key={idx}
              onClick={() => goToSlide(idx)}
              className={`w-3 h-3 rounded-full cursor-pointer ${idx === currentSlide ? "bg-blue-500" : "bg-gray-400"
                }`}
            />
          ))}
        </div>
      </section >

      {/* ================= FINAL CTA ================= */}
      <section className="py-20 text-center" >
        <h2 className="text-4xl font-light mb-4">
          Ready to Set Sail Into Luxury?
        </h2>
        <p className="text-gray-300 mb-6">
          Choose your perfect yacht and experience the sea like never before.
        </p>
        <button
          onClick={() => navigate("/pricing?goFleet=true")}
          className="px-10 py-4 rounded-full bg-gradient-to-r from-[#007bff] to-[#0056b3]"
        >
          Browse Our Fleet
        </button>


      </section>

      <Footer />
    </div >
  );
};

export default Homepage;