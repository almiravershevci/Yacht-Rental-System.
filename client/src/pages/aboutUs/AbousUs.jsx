import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";

import headerVideo from "../../assets/pictures/aboutUs/headerVideo.mp4";

import ourStoryImg1 from "../../assets/pictures/aboutUs/ourStory2.jpg";
import ourStoryImg2 from "../../assets/pictures/aboutUs/ourStory.jpg";
import boatVideo1 from "../../assets/pictures/aboutUs/Boat_13.mp4";
import boatVideo2 from "../../assets/pictures/aboutUs/sailing_boats_harbor_evening_calm_444.mp4";

import ourVisionImg from "../../assets/pictures/aboutUs/ourVision.jpg";
import ourVision2 from "../../assets/pictures/aboutUs/ourVision2.png";
import ourVision3 from "../../assets/pictures/aboutUs/ourVision3.png";

import team1 from "../../assets/pictures/aboutUs/boy.jpg";
import team2 from "../../assets/pictures/aboutUs/boy2.jpg";
import team3 from "../../assets/pictures/aboutUs/girl.jpg";
import insta2 from "../../assets/pictures/aboutUs/instagram2.png";
import twitter2 from "../../assets/pictures/aboutUs/twitter2.png";
import socialIcon from "../../assets/pictures/aboutUs/social.png";

import fleet1 from "../../assets/pictures/aboutUs/yacht1.jpg";
import fleet2 from "../../assets/pictures/aboutUs/yacht2.jpg";
import fleet3 from "../../assets/pictures/aboutUs/yacht3.jpg";
import fleet4 from "../../assets/pictures/aboutUs/yacht4.jpg";
import fleet5 from "../../assets/pictures/aboutUs/yacht5.jpg";
import fleet6 from "../../assets/pictures/aboutUs/yacht6.jpg";

import work1 from "../../assets/pictures/aboutUs/Fleet1.jpg";
import work2 from "../../assets/pictures/aboutUs/destination.jpg";
import work3 from "../../assets/pictures/aboutUs/voyage.jpg";

import expertiseImg from "../../assets/pictures/aboutUs/ourExpertise.jpg";

const AboutUs = () => {
const navigate = useNavigate();
const location = useLocation();

useEffect(() => {
  if (location.hash === "#our-fleet") {
    const element = document.getElementById("our-fleet");
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}, [location]);

const scrollToFleet = () => {
  const element = document.getElementById("our-fleet");
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};



  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white font-dmsans">
      <Header />

      {/* ================= VIDEO HEADER ================= */}
      <section className="w-full h-[400px] md:h-[600px] overflow-hidden relative">
        <video
          src={headerVideo}
          autoPlay
          loop
          muted
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </section>

      {/* ================= OUR STORY HEADER ================= */}
      <section className="py-14 text-center px-4">
        <motion.h4
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-blue-400 text-sm tracking-[0.25em]"
        >
          OUR STORY
        </motion.h4>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-[28px] md:text-[40px] max-w-3xl mx-auto mt-4 font-light"
        >
          Charting Our Course: The Yachtera Journey
        </motion.h1>
      </section>

      {/* ================= OUR STORY GRID ================= */}
      <section className="px-4 md:px-10 pb-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {/* 2010 */}
          <motion.div whileHover={{ scale: 1.03 }} className="relative rounded-[40px] overflow-hidden group h-64 md:h-[380px]">
            <img src={ourStoryImg1} alt="2010" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col justify-start items-start p-6">
              <h3 className="text-white text-lg font-light mb-2">2010</h3>
              <h1 className="text-blue-400 text-2xl md:text-3xl font-light max-w-xs">
                Yachtera The Early Days
              </h1>
            </div>
          </motion.div>

          {/* 2015 + 2018 */}
          <div className="flex flex-col gap-4">
            <motion.div whileHover={{ scale: 1.03 }} className="relative rounded-3xl overflow-hidden h-40 md:h-48 group">
              <video src={boatVideo1} autoPlay loop muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col justify-start items-end p-6 text-right">
                <h3 className="text-white text-lg font-light mb-1">2015</h3>
                <h1 className="text-blue-400 text-xl md:text-2xl font-light max-w-xs">
                  Expansion And Growth
                </h1>
              </div>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} className="relative rounded-3xl overflow-hidden h-40 md:h-48 group">
              <video src={boatVideo2} autoPlay loop muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col justify-start items-end p-6 text-right">
                <h3 className="text-white text-lg font-light mb-1">2018</h3>
                <h1 className="text-blue-400 text-xl md:text-2xl font-light max-w-xs">
                  Innovation And Excellence
                </h1>
              </div>
            </motion.div>
          </div>

          {/* 2025 */}
          <motion.div whileHover={{ scale: 1.03 }} className="relative rounded-[40px] overflow-hidden group h-64 md:h-[380px]">
            <img src={ourStoryImg2} alt="2025" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col justify-start items-start p-6">
              <h3 className="text-white text-lg font-light mb-2">2025</h3>
              <h1 className="text-blue-400 text-2xl md:text-3xl font-light max-w-sm">
                Future Aspirations
              </h1>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= OUR VISION ================= */}
      <section className="bg-white/5 py-16 px-4 md:px-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
          <div className="md:w-1/2">
            <img src={ourVisionImg} alt="Our Vision" className="w-full h-[320px] md:h-[420px] object-cover rounded-3xl shadow-xl" />
          </div>

          <div className="md:w-1/2 flex flex-col">
            <h3 className="text-blue-400 text-sm mt-2">OUR VISION</h3>
            <h1 className="text-[28px] md:text-[36px] mt-4 font-light">
              Our Vision: Navigating Tomorrow&apos;s Waters
            </h1>
            <p className="text-sm md:text-base text-gray-300 mt-5">
              Whether it’s a luxurious getaway, a thrilling adventure, or a serene escape, we provide meticulously maintained yachts.
            </p>

            <div className="flex gap-4 mt-6">
              <img src={ourVision2} className="w-20 h-20 object-contain" />
              <div>
                <h2 className="text-lg font-semibold mb-2">Our Vision</h2>
                <p className="text-sm text-gray-300">
                  We inspire our clients to explore and appreciate the beauty of the sea.
                </p>
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <img src={ourVision3} className="w-20 h-20 object-contain" />
              <div>
                <h2 className="text-lg font-semibold mb-2">Our Mission</h2>
                <p className="text-sm text-gray-300">
                  We ensure each journey meets the highest expectations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= OUR TEAM ================= */}
      <section className="py-16 px-4 md:px-10">
        <div className="text-center mb-10">
          <h4 className="text-blue-400 text-sm tracking-[0.25em]">OUR TEAM</h4>
          <h1 className="text-[28px] md:text-[40px] mt-4 font-light">
            Sailing With The Best
          </h1>
        </div>

        <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-3">
          {[{ img: team1, name: "Hugo Bashirian", role: "Chief Executive Officer" },
          { img: team2, name: "Gilberto Wilinkson", role: "Chief Operating Officer" },
          { img: team3, name: "Dianna Kozey", role: "Chief Financial Officer" }].map((m, idx) => (
            <motion.div key={idx} whileHover={{ y: -6 }} className="flex flex-col">
              <div className="relative rounded-[40px] overflow-hidden h-80 shadow-xl">
                <img
                  src={m.img}
                  className="w-full h-full object-cover scale-[0.92] object-top transition duration-500"
                />
                <h1 className="absolute bottom-6 left-6 text-white text-2xl md:text-3xl font-light">
                  {m.name}
                </h1>
              </div>
              <div className="mt-4 ml-2">
                <h3 className="text-sm md:text-base font-light mb-3 text-gray-300">
                  {m.role}
                </h3>
                <div className="flex gap-3">
                  <img
                    src={insta2}
                    className="w-7 h-7 brightness-0 invert opacity-90 hover:opacity-100 transition"
                  />
                  <img
                    src={twitter2}
                    className="w-7 h-7 brightness-0 invert opacity-90 hover:opacity-100 transition"
                  />
                  <img
                    src={socialIcon}
                    className="w-7 h-7 brightness-0 invert opacity-90 hover:opacity-100 transition"
                  />

                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= OUR FLEET ================= */}
      <section id="our-fleet" className="bg-white/5 py-16 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-[32px] mb-6 font-light">Our Fleet</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {[fleet1, fleet2, fleet3, fleet4, fleet5, fleet6].map((img, idx) => (
              <motion.div key={idx} whileHover={{ scale: 1.05 }} className="overflow-hidden rounded-3xl">
                <img src={img} className="w-full h-48 object-cover rounded-3xl" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="py-16 px-4 md:px-10">
        <div className="text-center mb-12">
          <h3 className="text-blue-400 text-sm tracking-[0.25em]">HOW IT WORKS</h3>
          <h1 className="text-[28px] md:text-[40px] max-w-3xl mx-auto mt-4 font-light">
            Your Yachting Experience, Step By Step
          </h1>
        </div>

        <div className="max-w-6xl mx-auto space-y-12">
          {[{
            img: work1, step: "01", title: "Browse Our Fleet", points: [
              "Explore our diverse fleet of luxurious yachts.",
              "View detailed specs and imagery.",
              "Get expert guidance from our team."
            ]
          }, {
            img: work2, step: "02", title: "Choose Your Destination", points: [
              "Select your dream region.",
              "Customize your route and experience.",
              "Receive tailored itinerary suggestions."
            ]
          }, {
            img: work3, step: "03", title: "Enjoy Your Voyage", points: [
              "Relax with a professional crew.",
              "Enjoy luxury amenities and cuisine.",
              "Create unforgettable memories."
            ]
          }].map((s, i) => (
            <div key={i} className={`flex flex-col md:flex-row ${i === 1 ? "md:flex-row-reverse" : ""} gap-8 items-center`}>
              <div className="md:w-1/2 rounded-2xl overflow-hidden">
                <img src={s.img} className="w-full h-64 md:h-72 object-cover" />
              </div>
              <div className="md:w-1/2 flex gap-4">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-xl flex items-center justify-center text-xl">
                  {s.step}
                </div>
                <div>
                  <h1 className="text-2xl mb-4">{s.title}</h1>
                  <ul className="space-y-3 text-sm text-gray-300">
                    {s.points.map((p, idx) => <li key={idx}>{p}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= EXPERTISE ================= */}
      <section className="bg-white/5 py-16 px-4 md:px-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-10">
          <div className="md:w-1/2">
            <h4 className="text-blue-400 text-sm tracking-[0.25em]">OUR EXPERTISE</h4>
            <h1 className="text-[28px] md:text-[36px] mt-3 font-light">
              Your Trusted Source For Yachting Excellence
            </h1>
            <p className="text-sm md:text-base text-gray-300 mt-4 mb-6">
              We ensure every journey meets the highest standards of luxury and service.
            </p>

            {[{ label: "Luxurious Fleet", value: 95 }, { label: "Exceptional Service", value: 98 }, { label: "Exclusive Destinations", value: 90 }].map((bar, i) => (
              <div key={i} className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <h2>{bar.label}</h2>
                  <h2 className="text-blue-400">{bar.value}%</h2>
                </div>
                <div className="w-full h-3 bg-white/20 rounded-full">
                  <div className={`h-3 bg-blue-600 rounded-full w-[${bar.value}%]`} />
                </div>
              </div>
            ))}
          </div>

          <div className="md:w-1/2 h-[320px] md:h-[420px]">
            <img src={expertiseImg} className="w-full h-full object-cover rounded-[40px]" />
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="py-16 px-4 text-center">
        <h1 className="text-[32px] md:text-[40px] mb-4 font-light">
          Ready To Set Sail Into Luxury?
        </h1>
        <p className="text-sm md:text-lg text-gray-300 mb-6 max-w-4xl mx-auto">
          Experience the ultimate in luxury yachting with Yachtera. Choose your
          perfect yacht and set sail to unforgettable destinations.
        </p>
        <button
  onClick={() => navigate("/pricing?goFleet=true")}
  className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-full px-8 py-3 text-sm md:text-base hover:scale-105 transition"
>
  Browse Our Fleet
</button>



      </section>

      <Footer />
    </div>
  );
};

export default AboutUs;
