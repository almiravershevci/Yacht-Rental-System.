import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";

import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import { yachtService } from "../../services/yachtService";

const Fleet = () => {
    const [yachts, setYachts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sortPrice, setSortPrice] = useState("low");
    const [minCapacity, setMinCapacity] = useState(0);
    const [location, setLocation] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const routerLocation = useLocation();
    const params = new URLSearchParams(routerLocation.search);
    const selectedCountry = params.get("country");

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchYachts();
    }, []);

    const fetchYachts = async () => {
        try {
            setLoading(true);
            setError("");
            // Use getYachtModels() to get only one yacht per kind/model
            const response = await yachtService.getYachtModels();
            // API might return { yachts: [...] } or just an array
            const yachtData = Array.isArray(response) ? response : (response.yachts || response.data || []);
            setYachts(yachtData);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load yachts. Please try again later.");
            console.error("Error fetching yachts:", err);
        } finally {
            setLoading(false);
        }
    };

    // Helper to get yacht image URL
    const getYachtImage = (yacht) => {
        if (yacht.imageUrl) return yacht.imageUrl;
        // Fallback to default image if no imageUrl
        return "https://via.placeholder.com/400x300?text=Yacht";
    };

    // Helper to generate slug from yacht name
    const getYachtSlug = (yacht) => {
        if (yacht.id) return yacht.id.toString();
        return yacht.name?.toLowerCase().replace(/\s+/g, "-") || "";
    };

    const filteredYachts = yachts
        .filter((y) => !y.isDeleted && (y.status === "AVAILABLE" || !y.status))
        .filter((y) => y.capacity >= minCapacity)
        .filter((y) =>
            selectedCountry
                ? y.location?.toLowerCase() === selectedCountry.toLowerCase()
                : location === "all" || y.location?.toLowerCase() === location.toLowerCase()
        )
        .sort((a, b) =>
            sortPrice === "low" ? a.price - b.price : b.price - a.price
        );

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
                    {!selectedCountry ? (
                        <>
                            <p className="uppercase tracking-[0.3em] text-xs mb-3 text-blue-400">
                                Full Fleet
                            </p>
                            <h1 className="font-unna text-[36px] md:text-[48px] font-light mb-3">
                                Explore Our Luxury Yachts
                            </h1>
                            <p className="text-gray-300 text-sm md:text-base">
                                Browse our complete fleet, carefully curated and sorted from the
                                most affordable to ultra-luxury experiences.
                            </p>
                        </>
                    ) : (
                        <>
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="uppercase tracking-[0.3em] text-xs mb-4 text-blue-400 font-semibold flex items-center justify-center gap-2"
                            >
                                <span className="w-8 h-px bg-gradient-to-r from-transparent to-blue-400"></span>
                                Destination
                                <span className="w-8 h-px bg-gradient-to-l from-transparent to-blue-400"></span>
                            </motion.p>
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                whileHover={{
                                    scale: 1.02,
                                }}
                                className="font-unna text-[28px] md:text-[36px] font-light mb-4"
                            >
                                <span className="bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
                                    Yachts in{" "}
                                    <span className="text-blue-400">
                                        {selectedCountry.charAt(0).toUpperCase() +
                                            selectedCountry.slice(1)}
                                    </span>
                                </span>
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="text-gray-300 text-sm md:text-base max-w-2xl mx-auto"
                            >
                                Discover our premium yacht collection available in this stunning destination
                            </motion.p>
                        </>
                    )}
                </motion.div>
            </section>


            {/* ================= FILTER BAR ================= */}
            {!selectedCountry && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-11/12 max-w-6xl mx-auto mb-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between"
                >
                    {/* Price */}
                    <div className="flex flex-col text-sm">
                        <span className="text-gray-400 mb-1">Price</span>
                        <select
                            value={sortPrice}
                            onChange={(e) => setSortPrice(e.target.value)}
                            className="bg-[#0a1f44] border border-[#1f2937] text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                        >
                            <option value="low" className="bg-[#0a1f44] text-white">
                                Low → High
                            </option>
                            <option value="high" className="bg-[#0a1f44] text-white">
                                High → Low
                            </option>
                        </select>
                    </div>

                    {/* Guests */}
                    <div className="flex flex-col text-sm">
                        <span className="text-gray-400 mb-1">Guests</span>
                        <select
                            value={minCapacity}
                            onChange={(e) => setMinCapacity(Number(e.target.value))}
                            className="bg-[#0a1f44] border border-[#1f2937] text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                        >
                            <option value={0} className="bg-[#0a1f44] text-white">
                                Any
                            </option>
                            <option value={6} className="bg-[#0a1f44] text-white">
                                6+
                            </option>
                            <option value={10} className="bg-[#0a1f44] text-white">
                                10+
                            </option>
                            <option value={15} className="bg-[#0a1f44] text-white">
                                15+
                            </option>
                        </select>
                    </div>

                    {/* Dates */}
                    <div className="flex flex-col text-sm">
                        <span className="text-gray-400 mb-1">Rent from</span>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-[#0a1f44] border border-[#1f2937] text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                        />
                    </div>

                    <div className="flex flex-col text-sm">
                        <span className="text-gray-400 mb-1">Return</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-[#0a1f44] border border-[#1f2937] text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-[#102a5e] transition-all duration-300"
                        />
                    </div>
                </motion.div>
            )}

            {/* ================= YACHTS ================= */}
            <section className="w-11/12 max-w-6xl mx-auto pb-20">
                {loading && (
                    <div className="text-center py-20">
                        <p className="text-gray-400">Loading yachts...</p>
                    </div>
                )}

                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-6 py-4 rounded-xl mb-6 text-center">
                        {error}
                    </div>
                )}

                {!loading && !error && filteredYachts.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-gray-400 text-lg">No yachts available matching your criteria.</p>
                    </div>
                )}

                {!loading && !error && filteredYachts.length > 0 && (
                    <div className="grid gap-8 md:grid-cols-3">
                        {filteredYachts.map((yacht, idx) => (
                            <motion.div
                                key={yacht.id || idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -8 }}
                                transition={{ duration: 0.4 }}
                                className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl overflow-hidden flex flex-col"
                            >
                                <img
                                    src={getYachtImage(yacht)}
                                    alt={yacht.name}
                                    className="w-full h-52 object-cover"
                                    onError={(e) => {
                                        e.target.src = "https://via.placeholder.com/400x300?text=Yacht";
                                    }}
                                />

                                <div className="p-5 flex flex-col gap-3 flex-1">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl">{yacht.name}</h3>
                                        <div className="flex items-center gap-1 text-sm text-white bg-transparent border-none px-0 py-0">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                className="w-4 h-4 mr-1 text-white inline-block"
                                            >
                                                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zM8 11c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                                            </svg>
                                            {yacht.capacity}
                                        </div>
                                    </div>

                                    <p className="text-sm text-gray-300">
                                        {yacht.description || "Spacious, comfortable and designed for unforgettable voyages on the open sea."}
                                    </p>

                                    <div className="mt-auto flex items-center justify-between">
                                        <p className="text-lg font-semibold text-blue-400">
                                            ${yacht.price?.toFixed(0) || 0} / day
                                        </p>
                                        <Link to={`/fleet/${getYachtSlug(yacht)}`}>
                                            <button className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white px-4 py-2 rounded-xl text-sm hover:scale-105 transition">
                                                View Details
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            <Footer />
        </div>
    );
};

export default Fleet;