import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import { yachtService } from "../../services/yachtService";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { useAuth } from "../../contexts/AuthContext";

const YachtDetails = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isAdmin } = useAuth();
    const [yacht, setYacht] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showBooking, setShowBooking] = useState(false);
    const [showPayment, setShowPayment] = useState(false);
    const [createdBooking, setCreatedBooking] = useState(null);
    const [bookingSuccess, setBookingSuccess] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const sectionRef = React.useRef(null);

    const [formData, setFormData] = useState({
        startDate: "",
        endDate: "",
        guests: 1,
        specialRequests: "",
    });

    const [paymentData, setPaymentData] = useState({
        method: "CARD",
        cardNumber: "",
        cardName: "",
        expiryDate: "",
        cvv: "",
    });

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
        fetchYacht();
    }, [slug]);

    const fetchYacht = async () => {
        try {
            setLoading(true);
            setError("");
            // Try to fetch by ID first (slug might be ID)
            let yachtData;
            if (!isNaN(slug)) {
                yachtData = await yachtService.getYachtById(slug);
            } else {
                // Fetch all yachts and find by name slug
                const yachts = await yachtService.getAllYachts();
                const yachtList = Array.isArray(yachts) ? yachts : (yachts.yachts || yachts.data || []);
                yachtData = yachtList.find(
                    (y) => y.name?.toLowerCase().replace(/\s+/g, "-") === slug ||
                           y.id?.toString() === slug
                );
            }
            
            if (yachtData) {
                setYacht(yachtData);
            } else {
                setError("Yacht not found");
            }
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load yacht details.");
            console.error("Error fetching yacht:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setBookingError(""); // Clear error on change
    };

    const handlePaymentChange = (e) => {
        setPaymentData({ ...paymentData, [e.target.name]: e.target.value });
        setPaymentError(""); // Clear error on change
    };

    // Calculate total price based on dates and yacht price
    const calculateTotalPrice = () => {
        if (!formData.startDate || !formData.endDate || !yacht?.price) {
            return 0;
        }
        const startDate = new Date(formData.startDate);
        const endDate = new Date(formData.endDate);
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) || 1;
        return days * yacht.price;
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Check authentication - isAuthenticated is a boolean, not a function
        if (!isAuthenticated) {
            setBookingError("Please login to make a booking");
            setTimeout(() => {
                navigate("/login");
            }, 2000);
            return;
        }

        // Validate yacht is loaded
        if (!yacht || !yacht.id) {
            setBookingError("Yacht information is not available. Please refresh the page.");
            return;
        }

        // Validate dates
        if (!formData.startDate || !formData.endDate) {
            setBookingError("Please select both start and end dates");
            return;
        }

        const startDate = new Date(formData.startDate);
        const endDate = new Date(formData.endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (startDate < today) {
            setBookingError("Start date cannot be in the past");
            return;
        }

        if (startDate >= endDate) {
            setBookingError("End date must be after start date");
            return;
        }

        // Validate guests
        const guests = parseInt(formData.guests) || 1;
        if (guests < 1) {
            setBookingError("Number of guests must be at least 1");
            return;
        }
        if (yacht.capacity && guests > yacht.capacity) {
            setBookingError(`Number of guests cannot exceed yacht capacity (${yacht.capacity})`);
            return;
        }

        setBookingLoading(true);
        setBookingError("");

        try {
            console.log("Creating booking with data:", {
                yachtId: yacht.id,
                startDate: formData.startDate,
                endDate: formData.endDate,
                guests,
                specialRequests: formData.specialRequests,
            });

            const booking = await bookingService.createBooking({
                yachtId: parseInt(yacht.id, 10), // Ensure yachtId is a number
                startDate: formData.startDate,
                endDate: formData.endDate,
                guests: guests,
                specialRequests: formData.specialRequests || "",
            });

            console.log("Booking created successfully:", booking);

            // Store booking and show payment step
            setCreatedBooking(booking);
            setShowBooking(false);
            setShowPayment(true);
            
            // Scroll to payment form
            setTimeout(() => {
                if (sectionRef.current) {
                    sectionRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                    });
                }
            }, 100);
        } catch (err) {
            console.error("Booking error:", err);
            const errorMessage = err.response?.data?.error || 
                               err.response?.data?.message || 
                               err.message || 
                               "Failed to create booking. Please try again.";
            setBookingError(errorMessage);
            
            // Keep form open on error so user can retry
            setShowBooking(true);
        } finally {
            setBookingLoading(false);
        }
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!createdBooking || !createdBooking.id) {
            setPaymentError("Booking information is not available. Please try again.");
            return;
        }

        // Validate payment method
        if (paymentData.method === "CARD") {
            if (!paymentData.cardNumber || !paymentData.cardName || !paymentData.expiryDate || !paymentData.cvv) {
                setPaymentError("Please fill in all card details");
                return;
            }
            // Basic card validation
            if (paymentData.cardNumber.replace(/\s/g, "").length < 16) {
                setPaymentError("Please enter a valid card number");
                return;
            }
            if (paymentData.cvv.length < 3) {
                setPaymentError("Please enter a valid CVV");
                return;
            }
        }

        setPaymentLoading(true);
        setPaymentError("");

        try {
            const totalPrice = calculateTotalPrice();
            console.log("Processing payment:", {
                bookingId: createdBooking.id,
                amount: totalPrice,
                method: paymentData.method,
            });

            const payment = await paymentService.pay({
                bookingId: createdBooking.id,
                amount: totalPrice,
                paymentMethod: paymentData.method, // Backend expects paymentMethod
                currency: "USD",
                cardDetails: paymentData.method === "CARD" ? {
                    cardNumber: paymentData.cardNumber.replace(/\s/g, ""),
                    cardName: paymentData.cardName,
                    expiryDate: paymentData.expiryDate,
                    cvv: paymentData.cvv,
                } : undefined,
            });

            console.log("Payment processed successfully:", payment);

            // Reset forms
            setFormData({
                startDate: "",
                endDate: "",
                guests: 1,
                specialRequests: "",
            });
            setPaymentData({
                method: "CARD",
                cardNumber: "",
                cardName: "",
                expiryDate: "",
                cvv: "",
            });

            setShowPayment(false);
            setBookingSuccess(true);
            setCreatedBooking(null);

            // Scroll to success message
            setTimeout(() => {
                if (sectionRef.current) {
                    sectionRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                    });
                }
            }, 100);
        } catch (err) {
            console.error("Payment error:", err);
            const errorMessage = err.response?.data?.error || 
                               err.response?.data?.message || 
                               err.message || 
                               "Failed to process payment. Please try again.";
            setPaymentError(errorMessage);
        } finally {
            setPaymentLoading(false);
        }
    };

    const getYachtImage = () => {
        if (yacht?.imageUrl) return yacht.imageUrl;
        return "https://via.placeholder.com/800x600?text=Yacht";
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713]">
                <p className="text-gray-400">Loading yacht details...</p>
            </div>
        );
    }

    if (error || !yacht) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713]">
                <div className="text-center">
                    <p className="text-red-400 mb-4">{error || "Yacht not found"}</p>
                    <Link to="/fleet" className="text-blue-400 hover:underline">
                        ← Back to Fleet
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white font-dmsans">
            <Header />

            <section ref={sectionRef} className="py-20 px-4">

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center"
                >
                    {/* LEFT — IMAGE */}
                    <motion.img
                        src={getYachtImage()}
                        alt={yacht.name}
                        animate={{
                            maxHeight: showBooking ? "100%" : "420px",
                        }}
                        transition={{
                            duration: 0.6,
                            ease: "easeInOut",
                        }}
                        className="w-full h-full max-h-[420px] object-cover rounded-2xl shadow-xl"
                        whileHover={!showBooking ? { scale: 1.02 } : {}}
                        onError={(e) => {
                            e.target.src = "https://via.placeholder.com/800x600?text=Yacht";
                        }}
                    />



                    {/* RIGHT — DETAILS */}
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col gap-4">
                        <h1 className="font-unna text-[32px] md:text-[40px] font-light">
                            {yacht.name}
                        </h1>

                        <p className="text-gray-300 text-sm md:text-base">
                            {yacht.description || `Experience ultimate comfort and elegance aboard the ${yacht.name}. Designed for luxury voyages, premium amenities, and unforgettable moments at sea.`}
                        </p>

                        {/* FEATURES */}
                        <div className="grid grid-cols-2 gap-3 text-sm text-gray-300 mt-4">
                            <span>📶 Wi-Fi</span>
                            <span>📺 TV</span>
                            <span className="flex items-center gap-2">
                            <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-4 h-4 text-white"
                            >
                             <path d="M7 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm10 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM7 12c-2.67 0-5 1.34-5 4v2h10v-2c0-2.66-2.33-4-5-4Zm10 0c-.34 0-.68.03-1 .08 1.6.8 3 2.2 3 3.92v2h5v-2c0-2.66-2.33-4-5-4Z" />
                            </svg>
                            {yacht.capacity}
                            </span>
                            <span>📍 {yacht.location}</span>
                            <span>🍽 Catering available</span>
                            <span>🛥 Premium crew</span>
                        </div>

                        {/* PRICE */}
                        <div className="text-2xl font-semibold text-blue-400 mt-4">
                            ${yacht.price?.toFixed(0) || 0} / day
                        </div>

                        <div className="mt-6 flex items-center w-full">
                            {/* Book Now */}
                            {!showBooking && !bookingSuccess && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    onClick={() => setShowBooking(true)}
                                    className="bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-full px-8 py-3 text-sm md:text-base"
                                >
                                    Book Now
                                </motion.button>
                            )}

                            {/* BOOKING FORM */}
                            {showBooking && !bookingSuccess && (
                                <motion.form
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4 }}
                                    onSubmit={handleBookingSubmit}
                                    className="mt-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-5 space-y-3 w-full"
                                >
                                    {bookingError && (
                                        <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                                            {bookingError}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label htmlFor="startDate" className="text-xs text-gray-400 mb-1 block">Start Date</label>
                                            <input
                                                id="startDate"
                                                type="date"
                                                name="startDate"
                                                value={formData.startDate}
                                                onChange={handleChange}
                                                min={new Date().toISOString().split('T')[0]}
                                                className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="endDate" className="text-xs text-gray-400 mb-1 block">End Date</label>
                                            <input
                                                id="endDate"
                                                type="date"
                                                name="endDate"
                                                value={formData.endDate}
                                                onChange={handleChange}
                                                min={formData.startDate || new Date().toISOString().split('T')[0]}
                                                className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="guests" className="text-xs text-gray-400 mb-1 block">Number of Guests</label>
                                        <input
                                            id="guests"
                                            type="number"
                                            name="guests"
                                            value={formData.guests}
                                            onChange={handleChange}
                                            min="1"
                                            max={yacht.capacity}
                                            className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="specialRequests" className="text-xs text-gray-400 mb-1 block">Special Requests (Optional)</label>
                                        <textarea
                                            id="specialRequests"
                                            name="specialRequests"
                                            value={formData.specialRequests}
                                            onChange={handleChange}
                                            rows="3"
                                            placeholder="Any special requests or notes..."
                                            className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500 resize-none"
                                        />
                                    </div>

                                    {/* Total Price Display */}
                                    {formData.startDate && formData.endDate && (
                                        <div className="bg-blue-500/20 border border-blue-500/50 rounded-xl p-4">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-300">Total Price:</span>
                                                <span className="text-2xl font-bold text-blue-400">
                                                    ${calculateTotalPrice().toLocaleString()}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) || 1} day(s) × ${yacht.price?.toFixed(0) || 0}/day
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            type="submit"
                                            disabled={bookingLoading}
                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-xl py-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {bookingLoading ? "Processing..." : "Confirm Booking"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowBooking(false);
                                                setBookingError("");
                                                setFormData({
                                                    startDate: "",
                                                    endDate: "",
                                                    guests: 1,
                                                    specialRequests: "",
                                                });
                                            }}
                                            disabled={bookingLoading}
                                            className="flex-1 bg-white/10 hover:bg-white/20 text-white rounded-xl py-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </motion.form>
                            )}

                            {/* PAYMENT FORM */}
                            {showPayment && createdBooking && (
                                <motion.form
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4 }}
                                    onSubmit={handlePaymentSubmit}
                                    className="mt-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-5 space-y-4 w-full"
                                >
                                    <div className="border-b border-white/10 pb-3 mb-3">
                                        <h3 className="text-lg font-semibold text-white mb-2">Payment Details</h3>
                                        <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-300">Amount to Pay:</span>
                                                <span className="text-xl font-bold text-blue-400">
                                                    ${calculateTotalPrice().toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {paymentError && (
                                        <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                                            {paymentError}
                                        </div>
                                    )}

                                    <div>
                                        <label className="text-xs text-gray-400 mb-1 block">Payment Method</label>
                                        <select
                                            name="method"
                                            value={paymentData.method}
                                            onChange={handlePaymentChange}
                                            className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                        >
                                            <option value="CARD">Credit/Debit Card</option>
                                            <option value="PAYPAL">PayPal</option>
                                            <option value="BANK_TRANSFER">Bank Transfer</option>
                                        </select>
                                    </div>

                                    {paymentData.method === "CARD" && (
                                        <>
                                            <div>
                                                <label htmlFor="cardName" className="text-xs text-gray-400 mb-1 block">Cardholder Name</label>
                                                <input
                                                    id="cardName"
                                                    type="text"
                                                    name="cardName"
                                                    value={paymentData.cardName}
                                                    onChange={handlePaymentChange}
                                                    placeholder="John Doe"
                                                    className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor="cardNumber" className="text-xs text-gray-400 mb-1 block">Card Number</label>
                                                <input
                                                    id="cardNumber"
                                                    type="text"
                                                    name="cardNumber"
                                                    value={paymentData.cardNumber}
                                                    onChange={(e) => {
                                                        // Format card number with spaces
                                                        const value = e.target.value.replace(/\s/g, "").replace(/\D/g, "");
                                                        const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
                                                        setPaymentData({ ...paymentData, cardNumber: formatted });
                                                    }}
                                                    placeholder="1234 5678 9012 3456"
                                                    maxLength="19"
                                                    className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label htmlFor="expiryDate" className="text-xs text-gray-400 mb-1 block">Expiry Date</label>
                                                    <input
                                                        id="expiryDate"
                                                        type="text"
                                                        name="expiryDate"
                                                        value={paymentData.expiryDate}
                                                        onChange={(e) => {
                                                            // Format as MM/YY
                                                            let value = e.target.value.replace(/\D/g, "");
                                                            if (value.length >= 2) {
                                                                value = value.slice(0, 2) + "/" + value.slice(2, 4);
                                                            }
                                                            setPaymentData({ ...paymentData, expiryDate: value });
                                                        }}
                                                        placeholder="MM/YY"
                                                        maxLength="5"
                                                        className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor="cvv" className="text-xs text-gray-400 mb-1 block">CVV</label>
                                                    <input
                                                        id="cvv"
                                                        type="text"
                                                        name="cvv"
                                                        value={paymentData.cvv}
                                                        onChange={(e) => {
                                                            const value = e.target.value.replace(/\D/g, "").slice(0, 4);
                                                            setPaymentData({ ...paymentData, cvv: value });
                                                        }}
                                                        placeholder="123"
                                                        maxLength="4"
                                                        className="w-full bg-white/10 text-white px-3 py-2 rounded-xl outline-none border border-white/20 focus:border-blue-500"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {paymentData.method === "PAYPAL" && (
                                        <div className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-xl text-sm">
                                            You will be redirected to PayPal to complete your payment.
                                        </div>
                                    )}

                                    {paymentData.method === "BANK_TRANSFER" && (
                                        <div className="bg-blue-500/20 border border-blue-500/50 text-blue-400 px-4 py-3 rounded-xl text-sm">
                                            Bank transfer details will be sent to your email after booking confirmation.
                                        </div>
                                    )}

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            type="submit"
                                            disabled={paymentLoading}
                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-xl py-3 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                                        >
                                            {paymentLoading ? "Processing Payment..." : `Pay $${calculateTotalPrice().toLocaleString()}`}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowPayment(false);
                                                setCreatedBooking(null);
                                                setPaymentError("");
                                                // Reset booking form too
                                                setFormData({
                                                    startDate: "",
                                                    endDate: "",
                                                    guests: 1,
                                                    specialRequests: "",
                                                });
                                            }}
                                            disabled={paymentLoading}
                                            className="flex-1 bg-white/10 hover:bg-white/20 text-white rounded-xl py-3 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </motion.form>
                            )}

                            {/* SUCCESS MESSAGE */}
                            {bookingSuccess && !showPayment && !createdBooking && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.4 }}
                                    className="mt-6 bg-green-500/20 border border-green-500/50 text-green-400 px-6 py-4 rounded-xl"
                                >
                                    <p className="font-medium mb-2 text-lg">✓ Booking & Payment Successful!</p>
                                    <p className="text-sm text-green-300 mb-3">Your booking has been confirmed and payment has been processed. You can view your bookings below.</p>
                                    <Link 
                                        to={isAdmin ? "/dashboard/bookings" : "/my-bookings"} 
                                        className="text-green-300 hover:text-green-200 underline text-sm"
                                    >
                                        View My Bookings →
                                    </Link>
                                </motion.div>
                            )}

                            {/* Spacer + Back to Fleet */}
                            {!showBooking && !showPayment && !bookingSuccess && (
                                <>
                                    <div className="flex-1" />
                                    <Link to="/fleet">
                                        <motion.div
                                            whileHover={{ scale: 1.1, x: -2 }}
                                            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-gray-300 hover:bg-white/20 transition cursor-pointer"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="w-5 h-5"
                                            >
                                                <path d="M15 18l-6-6 6-6" />
                                            </svg>
                                        </motion.div>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </motion.div>
            </section>

            <Footer />
        </div>
    );
};

export default YachtDetails;
