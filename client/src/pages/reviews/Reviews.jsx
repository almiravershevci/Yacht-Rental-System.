import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import { useEffect } from "react";
import { Star, Shield, TrendingUp, MessageSquare, X, CheckCircle2 } from "lucide-react";


/* ================= DATA ================= */

const FEATURES = {
    Crew: "Professional and experienced crew on every yacht.",
    Comfort: "Premium interiors and smooth sailing experience.",
    Booking: "Fast, transparent and secure booking system.",
    Routes: "Carefully curated luxury sea routes.",
    Value: "Fair pricing with luxury-level service.",
    Luxury: "High-end yachts designed for premium experiences.",
};

const REVIEWS = [
    {
        name: "Daniel Moore",
        rating: 5,
        verified: true,
        aspects: { crew: 5, comfort: 5, route: 5, value: 4 },
        text:
            "The booking process was seamless and the yacht exceeded all expectations. Truly a luxury experience from start to finish.",
    },
    {
        name: "Sophia Williams",
        rating: 5,
        verified: true,
        aspects: { crew: 5, comfort: 5, route: 4, value: 5 },
        text:
            "Outstanding crew and incredible comfort on board. This platform redefines yacht rentals.",
    },
    {
        name: "Marco Rossi",
        rating: 4,
        verified: false,
        aspects: { crew: 4, comfort: 4, route: 4, value: 4 },
        text:
            "Very professional service and excellent routes. Everything matched what was promised.",
    },
    {
        name: "Emma Johansson",
        rating: 5,
        verified: true,
        aspects: { crew: 5, comfort: 5, route: 5, value: 5 },
        text:
            "The yacht was spotless, modern and extremely comfortable. Highly recommended.",
    },
    {
        name: "Liam O'Connor",
        rating: 4,
        verified: true,
        aspects: { crew: 4, comfort: 4, route: 4, value: 4 },
        text:
            "Great value for money and a smooth booking experience. Will definitely use again.",
    },
    {
        name: "Aisha Khan",
        rating: 5,
        verified: false,
        aspects: { crew: 5, comfort: 5, route: 5, value: 5 },
        text:
            "From booking to sailing, everything felt premium and well-organized.",
    },
];

/* ================= COMPONENT ================= */

const Reviews = () => {
    const [activeFeature, setActiveFeature] = useState("Crew");
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [newRating, setNewRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const averageRating =
        REVIEWS.reduce((sum, r) => sum + r.rating, 0) / REVIEWS.length;

    const percentage = Math.round((averageRating / 5) * 100);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white relative overflow-hidden">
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

            {/* ================= HEADER ================= */}
            <section className="pt-20 pb-14 text-center relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="uppercase tracking-[0.3em] text-xs mb-4 text-blue-400 font-semibold flex items-center justify-center gap-2"
                    >
                        <span className="w-8 h-px bg-gradient-to-r from-transparent to-blue-400"></span>
                        Reviews & Testimonials
                        <span className="w-8 h-px bg-gradient-to-l from-transparent to-blue-400"></span>
                    </motion.p>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-4xl md:text-5xl lg:text-6xl font-light bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
                    >
                        Customer Reviews & Ratings
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-gray-300 mt-4 text-base md:text-lg"
                    >
                        Trusted by clients worldwide
                    </motion.p>
                </motion.div>
            </section>

            {/* ================= FEATURE FILTER ================= */}
            <section className="w-11/12 max-w-6xl mx-auto pb-16 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden group"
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
                        className="absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                            backgroundSize: "30px 30px",
                        }}
                    />

                    <div className="relative z-10">
                        <div className="flex flex-wrap gap-3 mb-6">
                            {Object.keys(FEATURES).map((feature, idx) => (
                                <motion.button
                                    key={feature}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setActiveFeature(feature)}
                                    className={`px-5 py-2.5 rounded-xl text-sm font-medium border transition-all duration-300 ${activeFeature === feature
                                            ? "bg-gradient-to-r from-blue-600 to-blue-500 border-blue-400/50 text-white shadow-lg shadow-blue-500/30"
                                            : "bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30"
                                        }`}
                                >
                                    ⚓ {feature}
                                </motion.button>
                            ))}
                        </div>
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={activeFeature}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                transition={{ duration: 0.3 }}
                                className="text-base text-gray-300 leading-relaxed"
                            >
                                {FEATURES[activeFeature]}
                            </motion.p>
                        </AnimatePresence>
                    </div>
                </motion.div>
            </section>

            {/* ================= RATING OVERVIEW (ROW) ================= */}
            <section className="w-11/12 max-w-6xl mx-auto pb-20 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
                    {/* PIE CHART */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, rotate: -10 }}
                        whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, type: "spring" }}
                        className="flex justify-center"
                    >
                        <div className="relative">
                            <motion.div
                                initial={{ scale: 0 }}
                                whileInView={{ scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
                                className="relative w-56 h-56 rounded-full"
                                style={{
                                    background: `conic-gradient(from 0deg, #3b82f6 ${percentage}%, rgba(255,255,255,0.1) ${percentage}%)`,
                                }}
                            >
                                <div className="absolute inset-6 bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] rounded-full flex flex-col items-center justify-center border-2 border-blue-500/20 shadow-2xl">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.3, type: "spring" }}
                                        className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent"
                                    >
                                        {averageRating.toFixed(1)}
                                    </motion.div>
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        whileInView={{ opacity: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.4 }}
                                        className="flex gap-0.5 mt-2"
                                    >
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                size={14}
                                                className={star <= Math.round(averageRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}
                                            />
                                        ))}
                                    </motion.div>
                                    <span className="text-xs text-gray-400 mt-2 font-medium">
                                        Worldwide rating
                                    </span>
                                </div>
                            </motion.div>
                            {/* Glow effect */}
                            <motion.div
                                animate={{
                                    opacity: [0.3, 0.6, 0.3],
                                    scale: [1, 1.1, 1],
                                }}
                                transition={{
                                    duration: 3,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl -z-10"
                            />
                        </div>
                    </motion.div>

                    {/* RATING TREND */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-500/20 rounded-xl">
                                <TrendingUp size={20} className="text-blue-400" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-semibold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                                Rating trend over time
                            </h3>
                        </div>

                        <div className="flex items-end gap-4 h-48 mb-4">
                            {[4.6, 4.7, 4.8, 4.9, 4.9, 5.0].map((value, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ height: 0, opacity: 0 }}
                                    whileInView={{ height: `${value * 20}px`, opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                                    whileHover={{ scale: 1.1, y: -4 }}
                                    className="flex-1 bg-gradient-to-t from-blue-600 via-blue-500 to-cyan-400 rounded-xl flex items-end justify-center relative group cursor-pointer shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all duration-300"
                                >
                                    <span className="text-xs font-semibold mb-2 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                        {value}
                                    </span>
                                    <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-400 font-medium">
                                        {value}
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <p className="text-xs text-gray-400 mt-4 text-center">
                            Average rating progression (last 6 months)
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* ================= MOST MENTIONED ================= */}
            <section className="w-11/12 max-w-6xl mx-auto pb-16 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
                >
                    <h3 className="font-semibold text-xl mb-6 flex items-center gap-3">
                        <MessageSquare size={24} className="text-blue-400" />
                        Most mentioned by guests
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        {["Crew", "Cleanliness", "Comfort", "Luxury", "Booking"].map((tag, idx) => (
                            <motion.span
                                key={tag}
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                whileHover={{ scale: 1.1, y: -2 }}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl text-sm font-medium backdrop-blur-sm hover:border-blue-400/50 transition-all duration-300 cursor-default"
                            >
                                ⭐ {tag}
                            </motion.span>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* ================= WRITE REVIEW ================= */}
            <div className="text-right w-11/12 max-w-6xl mx-auto pb-8 relative z-10">
                <motion.button
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    whileHover={{
                        scale: 1.05,
                        boxShadow: "0 20px 40px rgba(59, 130, 246, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowReviewModal(true)}
                    className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-8 py-3.5 rounded-xl font-semibold shadow-xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 relative overflow-hidden group"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        <MessageSquare size={18} />
                        Write a review
                    </span>
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6 }}
                    />
                </motion.button>
            </div>

            {/* ================= REVIEWS GRID ================= */}
            <section className="w-11/12 max-w-6xl mx-auto grid md:grid-cols-3 gap-6 pb-24 relative z-10">
                {REVIEWS.map((review, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                        whileHover={{ scale: 1.03, y: -8 }}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl hover:shadow-2xl hover:border-blue-500/30 transition-all duration-500 relative overflow-hidden group"
                    >
                        {/* Animated gradient overlay */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-br from-blue-500/0 via-purple-500/0 to-cyan-500/0 group-hover:from-blue-500/10 group-hover:via-purple-500/5 group-hover:to-cyan-500/10 transition-all duration-500 z-0"
                            initial={false}
                        />

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center font-bold text-sm">
                                        {review.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-lg">{review.name}</h4>
                                        {review.verified && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 0.2 }}
                                                className="flex items-center gap-1 mt-1"
                                            >
                                                <CheckCircle2 size={12} className="text-green-400" />
                                                <span className="text-xs text-green-400 font-medium">Verified</span>
                                            </motion.div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.3 }}
                                className="flex items-center gap-1 mb-4"
                            >
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <motion.div
                                        key={star}
                                        initial={{ scale: 0, rotate: -180 }}
                                        whileInView={{ scale: 1, rotate: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.3 + star * 0.05, type: "spring" }}
                                    >
                                        <Star
                                            size={18}
                                            className={star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}
                                        />
                                    </motion.div>
                                ))}
                            </motion.div>

                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.4 }}
                                className="text-sm text-gray-300 mb-6 leading-relaxed italic"
                            >
                                "{review.text}"
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.5 }}
                                className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10"
                            >
                                {Object.entries(review.aspects).map(([k, v], idx) => (
                                    <motion.div
                                        key={k}
                                        initial={{ opacity: 0, x: -10 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.5 + idx * 0.05 }}
                                        className="flex justify-between items-center"
                                    >
                                        <span className="capitalize text-xs text-gray-400 font-medium">{k}</span>
                                        <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star
                                                    key={star}
                                                    size={12}
                                                    className={star <= v ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}
                                                />
                                            ))}
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </div>
                    </motion.div>
                ))}
            </section>

            {/* ================= MODAL ================= */}
            <AnimatePresence>
                {showReviewModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
                        onClick={() => setShowReviewModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-gradient-to-br from-[#0a0f1e] via-[#0f172a] to-[#0a0f1e] rounded-3xl border border-white/20 p-8 w-full max-w-lg shadow-2xl relative overflow-hidden"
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
                                className="absolute inset-0 opacity-[0.03]"
                                style={{
                                    backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                                    backgroundSize: "30px 30px",
                                }}
                            />

                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-6">
                                    <motion.h3
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent"
                                    >
                                        Write Your Review
                                    </motion.h3>
                                    <motion.button
                                        initial={{ opacity: 0, rotate: -90 }}
                                        animate={{ opacity: 1, rotate: 0 }}
                                        whileHover={{ rotate: 90, scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setShowReviewModal(false)}
                                        className="p-2 rounded-xl hover:bg-white/10 transition-all duration-300 border border-white/10"
                                    >
                                        <X size={20} className="text-gray-300" />
                                    </motion.button>
                                </div>

                                <div className="flex justify-center gap-2 mb-6">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <motion.button
                                            key={s}
                                            whileHover={{ scale: 1.2, rotate: 15 }}
                                            whileTap={{ scale: 0.9 }}
                                            onMouseEnter={() => setHoverRating(s)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            onClick={() => setNewRating(s)}
                                            className="transition-all duration-200"
                                        >
                                            <Star
                                                size={40}
                                                className={
                                                    (hoverRating || newRating) >= s
                                                        ? "fill-yellow-400 text-yellow-400 drop-shadow-lg"
                                                        : "text-gray-600"
                                                }
                                            />
                                        </motion.button>
                                    ))}
                                </div>

                                {newRating > 0 && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="text-center text-sm text-gray-400 mb-4"
                                    >
                                        {newRating === 5 && "Excellent! ⭐⭐⭐⭐⭐"}
                                        {newRating === 4 && "Very Good! ⭐⭐⭐⭐"}
                                        {newRating === 3 && "Good! ⭐⭐⭐"}
                                        {newRating === 2 && "Fair ⭐⭐"}
                                        {newRating === 1 && "Poor ⭐"}
                                    </motion.p>
                                )}

                                <motion.textarea
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                    className="w-full bg-black/40 backdrop-blur-sm border border-white/20 rounded-xl p-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-black/60 focus:outline-none transition-all duration-300 resize-none min-h-[120px]"
                                    placeholder="Share your experience with us..."
                                    rows={5}
                                />

                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    disabled={!newRating || !reviewText.trim()}
                                    whileHover={
                                        !newRating || !reviewText.trim()
                                            ? {}
                                            : {
                                                scale: 1.02,
                                                boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)",
                                            }
                                    }
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        setShowReviewModal(false);
                                        setNewRating(0);
                                        setReviewText("");
                                    }}
                                    className={`w-full mt-6 py-3.5 rounded-xl font-semibold transition-all duration-300 relative overflow-hidden group ${!newRating || !reviewText.trim()
                                            ? "bg-gray-600/50 text-gray-400 cursor-not-allowed"
                                            : "bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white shadow-xl shadow-blue-500/30"
                                        }`}
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        <MessageSquare size={18} />
                                        Submit Review
                                    </span>
                                    {(!newRating || !reviewText.trim()) ? null : (
                                        <motion.div
                                            className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                            initial={{ x: "-100%" }}
                                            whileHover={{ x: "100%" }}
                                            transition={{ duration: 0.6 }}
                                        />
                                    )}
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
};

export default Reviews;