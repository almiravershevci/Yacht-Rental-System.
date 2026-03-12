import AdminLayout from "../../layouts/AdminLayout";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
    CreditCard,
    Landmark,
    Wallet,
    CheckCircle,
    Clock,
    XCircle,
    Search,
    Eye,
    RefreshCcw,
    Trash2,
} from "lucide-react";
import { paymentService } from "../../services/paymentService";
import { bookingService } from "../../services/bookingService";

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [bookings, setBookings] = useState({}); // Cache bookings by ID
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [refundId, setRefundId] = useState(null);
    const [refundReason, setRefundReason] = useState("");
    const [failId, setFailId] = useState(null);
    const [failReason, setFailReason] = useState("");
    const [failingPaymentId, setFailingPaymentId] = useState(null);
    const [originalStatus, setOriginalStatus] = useState(null);

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await paymentService.getAllPayments();
            const paymentsList = Array.isArray(data) ? data : (data.payments || data.data || []);
            setPayments(paymentsList);

            // Build booking map from enriched payment data
            const bookingMap = {};
            paymentsList.forEach(payment => {
                if (payment.booking && payment.bookingId) {
                    bookingMap[payment.bookingId] = payment.booking;
                }
            });
            setBookings(bookingMap);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load payments.");
            console.error("Error fetching payments:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatPaymentData = (payment) => {
        const booking = payment.booking || bookings[payment.bookingId] || {};
        const statusMap = {
            "COMPLETED": "Paid",
            "PENDING": "Pending",
            "FAILED": "Failed",
            "REFUNDED": "Refunded",
        };
        
        // Get customer name from multiple possible fields
        const customerName = booking.user?.fullName || 
                            booking.user?.name || 
                            booking.user?.username || 
                            (booking.user?.email ? booking.user.email.split('@')[0] : null) ||
                            `User #${booking.userId || payment.userId || "N/A"}`;
        
        // Get yacht name
        const yachtName = booking.yacht?.name || 
                         `Yacht #${booking.yachtId || "N/A"}`;
        
        // Map payment method
        const methodMap = {
            "CARD": "Credit Card",
            "PAYPAL": "PayPal",
            "BANK_TRANSFER": "Bank Transfer",
        };
        
        return {
            id: payment.id,
            customer: customerName,
            email: booking.user?.email || "",
            yacht: yachtName,
            amount: payment.amount || 0,
            currency: payment.currency || "USD",
            method: methodMap[payment.paymentMethod] || payment.method || payment.paymentMethod || "Credit Card",
            status: statusMap[payment.status] || payment.status || "Pending",
            transactionId: payment.id,
            date: payment.createdAt ? new Date(payment.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            refunds: payment.refunds || [],
        };
    };

    const formattedPayments = payments.map(formatPaymentData);

    const updatePaymentStatus = async (id, newStatus, currentStatus) => {
        try {
            const statusMap = {
                "Paid": "COMPLETED",
                "Pending": "PENDING",
                "Failed": "FAILED",
            };
            const apiStatus = statusMap[newStatus] || newStatus;
            
            if (apiStatus === "COMPLETED") {
                await paymentService.confirmPayment(id);
                await fetchPayments(); // Refresh payments
            } else if (apiStatus === "FAILED") {
                // Show modal to collect failure reason
                // Store original status and payment ID for potential revert
                setOriginalStatus(currentStatus);
                setFailingPaymentId(id);
                setFailId(id);
                // Don't refresh yet - wait for user to provide reason
                return;
            } else {
                // For other status changes, refresh immediately
                await fetchPayments();
            }
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to update payment status.");
            // On error, revert the status dropdown by refreshing
            await fetchPayments();
        }
    };
    
    const failPayment = async () => {
        if (!failReason.trim()) {
            alert("Please enter a failure reason.");
            return;
        }

        if (!failId) return;

        try {
            await paymentService.failPayment(failId, failReason);
            await fetchPayments(); // Refresh payments
            setFailId(null);
            setFailReason("");
            setFailingPaymentId(null);
            setOriginalStatus(null);
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to mark payment as failed.");
            // On error, refresh to revert status
            await fetchPayments();
        }
    };

    const cancelFailPayment = () => {
        setFailId(null);
        setFailReason("");
        setFailingPaymentId(null);
        setOriginalStatus(null);
        // Refresh to revert dropdown to original status
        fetchPayments();
    };



    /* ===== CRUD ACTIONS ===== */
    const refundPayment = async () => {
        if (!refundReason.trim()) {
            alert("Please enter a refund reason.");
            return;
        }

        if (!refundId) return;

        try {
            await paymentService.refundPayment(refundId, refundReason);
            await fetchPayments(); // Refresh payments
            setRefundId(null);
            setRefundReason("");
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to process refund.");
        }
    };




    /* ===== FILTERING ===== */

    const filteredPayments = formattedPayments.filter(p => {
        if (statusFilter !== "All" && p.status !== statusFilter) return false;

        return (
            p.customer.toLowerCase().includes(search.toLowerCase()) ||
            p.email.toLowerCase().includes(search.toLowerCase()) ||
            p.yacht.toLowerCase().includes(search.toLowerCase()) ||
            p.transactionId.toLowerCase().includes(search.toLowerCase())
        );
    });

    return (
        <AdminLayout>

            {/* HEADER */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-2xl font-semibold tracking-tight">
                    Payments
                </h1>
                <p className="text-sm text-gray-400 mt-1">
                    Monitor, review, and manage all payment transactions
                </p>
                {error && (
                    <div className="mt-4 bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}
            </motion.div>

            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                {[
                    {
                        label: "Total Revenue",
                        value: `$${formattedPayments
                            .filter(p => p.status === "Paid")
                            .reduce((a, b) => a + b.amount, 0)
                            .toLocaleString()}`,
                    },
                    {
                        label: "Paid",
                        value: formattedPayments.filter(p => p.status === "Paid").length,
                    },
                    {
                        label: "Pending",
                        value: formattedPayments.filter(p => p.status === "Pending").length,
                    },
                    {
                        label: "Failed",
                        value: formattedPayments.filter(p => p.status === "Failed").length,
                    },
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white/5 backdrop-blur-xl
p-6 rounded-2xl border border-white/10
hover:border-white/20 transition"

                    >
                        <p className="text-sm text-gray-400">{item.label}</p>
                        <h2 className="text-3xl font-semibold mt-2">
                            {item.value}
                        </h2>
                    </motion.div>
                ))}
            </div>

            {/* CONTROLS */}
            <div className="flex flex-wrap gap-4 mb-6 items-center">
                <div className="relative">
                    <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by customer, yacht, or transaction ID"
                        className="pl-9 pr-4 py-2 rounded-xl
    bg-white/5 border border-white/10
    text-sm text-white
    focus:outline-none focus:border-blue-500/40"
                    />

                </div>

                {["All", "Paid", "Pending", "Failed"].map(s => (
                    <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`px-4 py-2 rounded-xl text-sm transition
                        ${statusFilter === s
                                ? "bg-blue-500/20 text-blue-400"
                                : "bg-white/5 text-gray-400 hover:text-white"
                            }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {/* PAYMENTS TABLE */}
            <div className="bg-white/5 backdrop-blur-xl
            p-6 rounded-2xl border border-white/10">

                <h3 className="font-semibold mb-6">
                    Payment Records
                </h3>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-gray-400 text-left border-b border-white/10">
                                <th className="py-3">Customer</th>
                                <th>Yacht</th>
                                <th>Amount</th>
                                <th>Method</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th></th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-white/5">
                            {loading && formattedPayments.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-8 text-gray-400">
                                        Loading payments...
                                    </td>
                                </tr>
                            ) : filteredPayments.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-8 text-gray-400">
                                        No payments found.
                                    </td>
                                </tr>
                            ) : (
                                filteredPayments.map((p, i) => (
                                <motion.tr
                                    key={p.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-white/5 transition"
                                >
                                    <td className="py-3">
                                        <p className="font-medium">{p.customer}</p>
                                        <p className="text-xs text-gray-400">{p.email}</p>
                                    </td>
                                    <td>{p.yacht}</td>
                                    <td className="font-semibold">
                                        ${p.amount.toLocaleString()} {p.currency}
                                    </td>
                                    <td className="flex items-center gap-2">
                                        {p.method === "Credit Card" && <CreditCard size={14} />}
                                        {p.method === "Bank Transfer" && <Landmark size={14} />}
                                        {p.method === "Cash" && <Wallet size={14} />}
                                        {p.method}
                                    </td>
                                    <td>
                                        {p.status === "Refunded" ? (
                                            <span className="px-3 py-1 rounded-lg text-xs font-medium uppercase
        bg-blue-500/20 text-blue-400">
                                                Refunded
                                            </span>
                                        ) : (
                                            <select
                                                value={p.status}
                                                onChange={(e) => updatePaymentStatus(p.id, e.target.value, p.status)}
                                                className={`px-3 py-1 rounded-lg text-xs font-medium uppercase
    bg-[#0b1437] border border-white/10
    focus:outline-none cursor-pointer
                                                ${p.status === "Paid"
                                                        ? "text-green-400"
                                                        : p.status === "Pending"
                                                            ? "text-yellow-400"
                                                            : "text-red-400"
                                                    }`}
                                            >
                                                {["Pending", "Paid", "Failed"].map(status => (
                                                    <option
                                                        key={status}
                                                        value={status}
                                                        className={
                                                            status === "Paid"
                                                                ? "text-green-400"
                                                                : status === "Pending"
                                                                    ? "text-yellow-400"
                                                                    : "text-red-400"
                                                        }
                                                    >
                                                        {status}
                                                    </option>
                                                ))}

                                            </select>
                                        )}
                                    </td>

                                    <td className="text-gray-400">{p.date}</td>

                                    {/* ACTIONS */}
                                    <td className="flex gap-2">
                                        <button
                                            title="View payment details"
                                            onClick={() => setSelectedPayment(p)}
                                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                                        >
                                            <Eye size={14} />
                                        </button>


                                        {p.status === "Paid" && (
                                            <button
                                                title="Refund payment"
                                                onClick={() => setRefundId(p.id)}
                                                className="p-2 rounded-lg bg-yellow-500/20 text-yellow-400
hover:bg-yellow-500/30 transition"
                                            >
                                                <RefreshCcw size={14} />
                                            </button>
                                        )}

                                    </td>
                                </motion.tr>
                            )))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* REFUND CONFIRMATION */}
            <AnimatePresence>
                {refundId && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50
                        flex items-center justify-center bg-black/60"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            className="bg-[#0b1437] p-6 rounded-2xl
                            border border-white/10 w-80"
                        >
                            <h3 className="font-semibold mb-2">
                                Refund payment?
                            </h3>
                            <p className="text-sm text-gray-400 mb-6">
                                This will mark the payment as refunded.
                            </p>
                            <textarea
                                value={refundReason}
                                onChange={(e) => setRefundReason(e.target.value)}
                                placeholder="Enter refund reason (required)"
                                rows={3}
                                className="w-full mb-6 px-3 py-2 rounded-xl
    bg-white/5 border border-white/10
    text-sm text-white resize-none
    focus:outline-none focus:border-yellow-500/40"
                            />

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => {
                                        setRefundId(null);
                                        setRefundReason("");
                                    }}
                                    className="text-gray-400"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={refundPayment}
                                    disabled={!refundReason.trim()}
                                    className={`px-4 py-2 rounded-lg transition
                                        ${refundReason.trim()
                                            ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                                            : "bg-white/10 text-gray-500 cursor-not-allowed"
                                        }`}
                                >
                                    Process Refund
                                </button>

                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FAIL PAYMENT CONFIRMATION */}
            <AnimatePresence>
                {failId && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50
                        flex items-center justify-center bg-black/60"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            className="bg-[#0b1437] p-6 rounded-2xl
                            border border-white/10 w-80"
                        >
                            <h3 className="font-semibold mb-2">
                                Mark payment as failed?
                            </h3>
                            <p className="text-sm text-gray-400 mb-6">
                                This will mark the payment as failed. Please provide a reason.
                            </p>
                            <textarea
                                value={failReason}
                                onChange={(e) => setFailReason(e.target.value)}
                                placeholder="Enter failure reason (required)"
                                rows={3}
                                className="w-full mb-6 px-3 py-2 rounded-xl
    bg-white/5 border border-white/10
    text-sm text-white resize-none
    focus:outline-none focus:border-red-500/40"
                            />

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={cancelFailPayment}
                                    className="text-gray-400 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={failPayment}
                                    disabled={!failReason.trim()}
                                    className={`px-4 py-2 rounded-lg transition
                                        ${failReason.trim()
                                            ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                                            : "bg-white/10 text-gray-500 cursor-not-allowed"
                                        }`}
                                >
                                    Mark as Failed
                                </button>

                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* PAYMENT DETAILS MODAL */}
            <AnimatePresence>
                {selectedPayment && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50
            flex items-center justify-center bg-black/60"
                    >
                        <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            className="bg-[#0b1437] p-6 rounded-2xl
                border border-white/10 w-[420px]"
                        >
                            <h3 className="font-semibold mb-4">
                                Payment Details
                            </h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Customer</span>
                                    <span>{selectedPayment.customer}</span>
                                </div>
                                {/* REFUND HISTORY */}
                                <div className="mt-6">
                                    <h4 className="text-sm font-semibold mb-3">
                                        Refund History
                                    </h4>

                                    {selectedPayment.refunds && selectedPayment.refunds.length > 0 ? (
                                        <div className="space-y-2">
                                            {selectedPayment.refunds.map((refund, idx) => (
                                                <div
                                                    key={refund?.id || idx}
                                                    className="flex justify-between items-center
                    bg-white/5 border border-white/10
                    rounded-xl px-4 py-2 text-sm"
                                                >
                                                    <div>
                                                        <p className="font-medium">
                                                            ${(refund?.amount || 0).toLocaleString()}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {refund?.reason || "No reason provided"}
                                                        </p>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-xs text-gray-400">
                                                            {refund?.date || "N/A"}
                                                        </p>
                                                        <p className="text-xs uppercase font-medium
                        text-green-400">
                                                            {refund?.status || "UNKNOWN"}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-400">
                                            No refunds recorded for this payment.
                                        </p>
                                    )}
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Email</span>
                                    <span>{selectedPayment.email}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Yacht</span>
                                    <span>{selectedPayment.yacht}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Transaction ID</span>
                                    <span className="font-mono text-xs">
                                        {selectedPayment.transactionId}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Amount</span>
                                    <span className="font-semibold">
                                        ${selectedPayment.amount.toLocaleString()} {selectedPayment.currency}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Payment Method</span>
                                    <span>{selectedPayment.method}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Status</span>
                                    <span className="uppercase font-medium">
                                        {selectedPayment.status}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">Date</span>
                                    <span>{selectedPayment.date}</span>
                                </div>
                            </div>

                            <div className="flex justify-end mt-6">
                                <button
                                    onClick={() => setSelectedPayment(null)}
                                    className="px-4 py-2 rounded-lg
                        bg-white/10 hover:bg-white/20 transition"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </AdminLayout>
    );
};

export default Payments;
