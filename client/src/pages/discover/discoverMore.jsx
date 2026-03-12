import React, { useEffect } from "react";
import { motion } from "framer-motion";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import boat1 from "../../assets/pictures/discoverMore/boat1.mp4";
import boat2 from "../../assets/pictures/discoverMore/boat2.mp4";
import boat3 from "../../assets/pictures/discoverMore/boat3.mp4";

import boat1Poster from "../../assets/pictures/discoverMore/boat1.jpg";
import boat2Poster from "../../assets/pictures/discoverMore/boat2.jpg";
import boat3Poster from "../../assets/pictures/discoverMore/boat3.jpg";


const DiscoverMore = () => {
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white">
            <Header />

            {/* ================= HERO ================= */}
            <section className="pt-24 pb-20 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl md:text-5xl font-light"
                >
                    More Than a Yacht Rental Platform
                </motion.h1>
                <p className="text-gray-300 mt-4 max-w-2xl mx-auto">
                    We don’t just rent yachts — we craft unforgettable experiences on the open sea.
                </p>
            </section>

            {/* ================= STORY ================= */}
            <section className="w-11/12 max-w-6xl mx-auto pb-20 grid md:grid-cols-2 gap-12">
                <motion.div
                    initial={{ opacity: 0, x: -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="p-6 border border-blue-900/40 rounded-3xl"
                >
                    <h2 className="text-3xl font-light mb-4">Our Story</h2>
                    <p className="text-gray-300 leading-relaxed">
                        Founded by passionate sailors and luxury travel experts, our yacht rental
                        system was built to remove complexity and elevate comfort. From small
                        private charters to elite luxury voyages, we connect people with the sea
                        in the most elegant way possible.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="p-6 border border-blue-900/40 rounded-3xl"


                >

                    <h3 className="font-semibold mb-3">What makes us different</h3>
                    <ul className="space-y-2 text-sm text-gray-300">
                        <li>✔ Carefully curated fleet</li>
                        <li>✔ Verified crews & captains</li>
                        <li>✔ Transparent pricing</li>
                        <li>✔ Seamless booking experience</li>
                    </ul>
                </motion.div>
            </section>

            {/* ================= TIMELINE ================= */}
            <section className="w-11/12 max-w-6xl mx-auto pb-24">
                <h2 className="text-3xl font-light mb-10 text-center">
                    Our Journey
                </h2>

                <div className="relative border-l border-white/20 ml-4">
                    {[
                        { year: "2019", text: "Platform founded by maritime experts." },
                        { year: "2021", text: "1,000+ verified charters completed." },
                        { year: "2023", text: "Expanded to 15+ global destinations." },
                        { year: "2025", text: "Luxury fleet & elite partnerships launched." },
                    ].map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="mb-10 ml-8"
                        >
                            <div className="absolute -left-[9px] w-4 h-4 bg-blue-500 rounded-full" />
                            <h4 className="text-blue-400 font-semibold">{item.year}</h4>
                            <p className="text-gray-300 text-sm mt-1">{item.text}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ================= VIDEO STORIES ================= */}
            {/* ================= VIDEO STORIES ================= */}
            <div className="w-11/12 max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
                {[
                    { title: "Mediterranean Escape", video: boat1, poster: boat1Poster },
                    { title: "Corporate Retreat", video: boat2, poster: boat2Poster },
                    { title: "Luxury Honeymoon", video: boat3, poster: boat3Poster },
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        className="relative bg-white/10 border border-white/20 rounded-3xl overflow-hidden shadow-xl"
                    >
                        <video
                            src={item.video}
                            poster={item.poster}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="auto"
                            className="w-full h-56 min-h-[14rem] object-cover"
                        />


                        {/* Dark overlay */}
                        <div className="absolute inset-0 bg-black/30 pointer-events-none" />

                        {/* Title */}
                        <span className="absolute bottom-4 left-4 text-sm text-white font-medium">
                            {item.title}
                        </span>
                    </motion.div>
                ))}
            </div>


            {/* ================= STATS COUNTERS ================= */}
            <section className="py-20">
                <div className="w-11/12 max-w-6xl mx-auto grid md:grid-cols-4 gap-8 text-center">
                    {[
                        { value: "1200+", label: "Successful Voyages" },
                        { value: "350+", label: "Luxury Yachts" },
                        { value: "15+", label: "Global Destinations" },
                        { value: "98%", label: "Client Satisfaction" },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="bg-white/10 border border-white/20 rounded-2xl p-6"
                        >
                            <h3 className="text-4xl font-bold text-blue-400">
                                {stat.value}
                            </h3>
                            <p className="text-sm text-gray-300 mt-2">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ================= AWARDS ================= */}
            <section className="py-20 border-t border-blue-900/30">


                <div className="w-11/12 max-w-6xl mx-auto text-center mb-12">
                    <h2 className="text-3xl font-light">
                        Awards & Certifications
                    </h2>
                    <p className="text-gray-300 mt-3">
                        Recognized by industry leaders worldwide
                    </p>
                </div>

                <div className="w-11/12 max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
                    {[
                        "Luxury Travel Award",
                        "Maritime Excellence Certified",
                        "Top Yacht Rental Platform",
                        "ISO Service Quality",
                    ].map((award, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ scale: 1.05 }}
                            className="bg-white/10 border border-white/20 rounded-2xl p-6 text-sm text-gray-300 text-center"
                        >
                            🏆 {award}
                        </motion.div>
                    ))}
                </div>
            </section>



            <Footer />
        </div>
    );
};

export default DiscoverMore;
