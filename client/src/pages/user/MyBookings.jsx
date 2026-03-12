import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../assets/components/header/Header";
import Footer from "../../assets/components/footer/Footer";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { useAuth } from "../../contexts/AuthContext";
import { Calendar, Clock, DollarSign, MapPin, Users, X, CheckCircle } from "lucide-react";

const MyBookings = () => {
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState({}); // Map of bookingId -> payment
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelId, setCancelId] = useState(null);
    const [cancelReason, setCancelReason] = useState("");

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        fetchBookings();
    }, [isAuthenticated, navigate]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");
            
            // Fetch user bookings and payments in parallel
            const [bookingsData, paymentsData] = await Promise.all([
                bookingService.getMyBookings(),
                paymentService.getMyPayments().catch(() => []), // Fetch all user payments, catch errors gracefully
            ]);
            
            const bookingsList = Array.isArray(bookingsData) ? bookingsData : (bookingsData.bookings || bookingsData.data || []);
            setBookings(bookingsList);

            // Create payment map by bookingId
            const paymentMap = {};
            const paymentsList = Array.isArray(paymentsData) ? paymentsData : (paymentsData.payments || paymentsData.data || []);
            paymentsList.forEach(payment => {
                if (payment.bookingId) {
                    paymentMap[payment.bookingId] = payment;
                }
            });
            setPayments(paymentMap);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load your bookings.");
            console.error("Error fetching bookings:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!cancelId) return;

        if (!cancelReason.trim()) {
            alert("Please provide a reason for cancellation.");
            return;
        }

        try {
            await bookingService.cancelBooking(cancelId);
            await fetchBookings(); // Refresh bookings
            setCancelId(null);
            setCancelReason("");
            alert("Booking cancelled successfully.");
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to cancel booking.");
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    const formatStatus = (status) => {
        const statusMap = {
            "PENDING": { text: "Pending", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
            "CONFIRMED": { text: "Confirmed", color: "bg-green-500/20 text-green-400 border-green-500/30" },
            "CANCELLED": { text: "Cancelled", color: "bg-red-500/20 text-red-400 border-red-500/30" },
        };
        return statusMap[status] || { text: status, color: "bg-gray-500/20 text-gray-400 border-gray-500/30" };
    };

    const formatPaymentStatus = (payment) => {
        if (!payment) {
            return { text: "Payment Pending", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" };
        }
        const statusMap = {
            "COMPLETED": { text: "Paid", color: "bg-green-500/20 text-green-400 border-green-500/30" },
            "PENDING": { text: "Payment Pending", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
            "FAILED": { text: "Payment Failed", color: "bg-red-500/20 text-red-400 border-red-500/30" },
            "REFUNDED": { text: "Refunded", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
        };
        return statusMap[payment.status] || { text: "Unknown", color: "bg-gray-500/20 text-gray-400 border-gray-500/30" };
    };

    const calculateDuration = (startDate, endDate) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    if (!isAuthenticated) {
        return null; // Will redirect to login
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713] text-white font-dmsans">
            <Header />

            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    {/* HEADER */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent mb-2">
                            My Bookings
                        </h1>
                        <p className="text-gray-400">
                            View and manage all your yacht rental bookings
                        </p>
                    </motion.div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mb-6 bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* BOOKINGS LIST */}
                    {loading ? (
                        <div className="text-center py-20">
                            <p className="text-gray-400">Loading your bookings...</p>
                        </div>
                    ) : bookings.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center"
                        >
                            <Calendar size={64} className="mx-auto mb-4 text-gray-400" />
                            <h3 className="text-xl font-semibold mb-2">No Bookings Yet</h3>
                            <p className="text-gray-400 mb-6">
                                You haven't made any bookings yet. Start exploring our fleet!
                            </p>
                            <Link
                                to="/fleet"
                                className="inline-block bg-gradient-to-r from-[#007bff] to-[#0056b3] text-white rounded-full px-8 py-3 hover:opacity-90 transition"
                            >
                                Browse Yachts
                            </Link>
                        </motion.div>
                    ) : (
                        <div className="space-y-6">
                            {bookings.map((booking, index) => {
                                const payment = payments[booking.id];
                                const statusInfo = formatStatus(booking.status);
                                const paymentInfo = formatPaymentStatus(payment);
                                const duration = calculateDuration(booking.startDate, booking.endDate);
                                const yacht = booking.yacht || {};

                                return (
                                    <motion.div
                                        key={booking.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all"
                                    >
                                        <div className="grid md:grid-cols-3 gap-6">
                                            {/* LEFT - YACHT INFO */}
                                            <div className="md:col-span-2">
                                                <div className="flex items-start gap-4 mb-4">
                                                    <img
                                                        src={yacht.imageUrl || "https://via.placeholder.com/120x120?text=Yacht"}
                                                        alt={yacht.name || "Yacht"}
                                                        className="w-24 h-24 rounded-xl object-cover"
                                                        onError={(e) => {
                                                            e.target.src = "https://via.placeholder.com/120x120?text=Yacht";
                                                        }}
                                                    />
                                                    <div className="flex-1">
                                                        <h3 className="text-xl font-semibold mb-1">
                                                            {yacht.name || `Yacht #${booking.yachtId}`}
                                                        </h3>
                                                        <p className="text-sm text-gray-400 mb-3">
                                                            {yacht.description || "Luxury yacht rental"}
                                                        </p>
                                                        <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                                                            <span className="flex items-center gap-1">
                                                                <MapPin size={14} />
                                                                {yacht.location || "N/A"}
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <Users size={14} />
                                                                {yacht.capacity || booking.capacity || "N/A"} guests
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* BOOKING DETAILS */}
                                                <div className="grid grid-cols-2 gap-4 mt-4">
                                                    <div className="bg-white/5 rounded-xl p-4">
                                                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                                                            <Calendar size={16} />
                                                            <span className="text-xs">Start Date</span>
                                                        </div>
                                                        <p className="font-medium">{formatDate(booking.startDate)}</p>
                                                    </div>
                                                    <div className="bg-white/5 rounded-xl p-4">
                                                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                                                            <Calendar size={16} />
                                                            <span className="text-xs">End Date</span>
                                                        </div>
                                                        <p className="font-medium">{formatDate(booking.endDate)}</p>
                                                    </div>
                                                    <div className="bg-white/5 rounded-xl p-4">
                                                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                                                            <Clock size={16} />
                                                            <span className="text-xs">Duration</span>
                                                        </div>
                                                        <p className="font-medium">{duration} day{duration !== 1 ? 's' : ''}</p>
                                                    </div>
                                                    <div className="bg-white/5 rounded-xl p-4">
                                                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                                                            <DollarSign size={16} />
                                                            <span className="text-xs">Total Price</span>
                                                        </div>
                                                        <p className="font-medium text-blue-400">
                                                            ${booking.totalPrice?.toLocaleString() || "0.00"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* RIGHT - STATUS & ACTIONS */}
                                            <div className="space-y-4">
                                                {/* STATUS BADGES */}
                                                <div className="space-y-2">
                                                    <div>
                                                        <span className="text-xs text-gray-400 mb-1 block">Booking Status</span>
                                                        <span className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${statusInfo.color}`}>
                                                            {statusInfo.text}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-xs text-gray-400 mb-1 block">Payment Status</span>
                                                        <span className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${paymentInfo.color}`}>
                                                            {paymentInfo.text}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* ACTIONS */}
                                                <div className="pt-4 border-t border-white/10">
                                                    {booking.status === "CONFIRMED" && (
                                                        <>
                                                            <div className="mb-3 flex items-center gap-2 text-green-400 text-sm">
                                                                <CheckCircle size={16} />
                                                                <span>Confirmed & Ready</span>
                                                            </div>
                                                            <button
                                                                onClick={() => setCancelId(booking.id)}
                                                                className="w-full px-4 py-2 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition text-sm font-medium"
                                                            >
                                                                Cancel Booking
                                                            </button>
                                                        </>
                                                    )}
                                                    {booking.status === "PENDING" && (
                                                        <button
                                                            onClick={() => setCancelId(booking.id)}
                                                            className="w-full px-4 py-2 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition text-sm font-medium"
                                                        >
                                                            Cancel Booking
                                                        </button>
                                                    )}
                                                    {booking.status === "CANCELLED" && (
                                                        <div className="text-center">
                                                            <p className="text-sm text-gray-400 mb-1">
                                                                This booking has been cancelled
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                Contact support for refunds
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* CANCEL MODAL */}
            {cancelId && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-gradient-to-br from-[#0a0f1e] via-[#0f172a] to-[#0a0f1e] rounded-2xl border border-white/20 p-6 max-w-md w-full"
                    >
                        <h3 className="font-bold text-lg mb-2 text-white">
                            Cancel Booking?
                        </h3>
                        <p className="text-sm text-gray-400 mb-4">
                            Please provide a reason for cancellation. This action cannot be undone.
                        </p>
                        <textarea
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Enter cancellation reason..."
                            rows={4}
                            className="w-full mb-4 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white resize-none focus:outline-none focus:border-red-500/50"
                        />
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setCancelId(null);
                                    setCancelReason("");
                                }}
                                className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
                            >
                                Keep Booking
                            </button>
                            <button
                                onClick={handleCancel}
                                disabled={!cancelReason.trim()}
                                className={`px-4 py-2 rounded-lg border transition
                                    ${cancelReason.trim()
                                        ? "bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30"
                                        : "bg-white/10 text-gray-500 border-gray-500/30 cursor-not-allowed"
                                    }`}
                            >
                                Cancel Booking
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default MyBookings;
