import { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { bookingService } from "../../services/bookingService";
import { userService } from "../../services/userService";
import { paymentService } from "../../services/paymentService";
import { yachtService } from "../../services/yachtService";

const dealBadge = {
    Silver: "bg-gray-700 text-gray-200",
    Gold: "bg-yellow-600/20 text-yellow-400",
    Platinum: "bg-indigo-600/20 text-indigo-400",
};

const stayBadge = {
    Finished: "bg-green-600/20 text-green-400",
    Ongoing: "bg-blue-600/20 text-blue-400",
    Upcoming: "bg-orange-600/20 text-orange-400",
};

const selectClass =
    "bg-[#0a1f44] text-white text-sm rounded-md px-3 py-2 border border-[#1f2937] focus:outline-none hover:bg-[#102a5e]";

const Customer = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [openActionId, setOpenActionId] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            // Fetch bookings, payments, and yachts
            const [bookingsData, paymentsData, yachtsData] = await Promise.all([
                bookingService.getAllBookings(),
                paymentService.getAllPayments(),
                yachtService.getAllYachts(),
            ]);

            const bookings = Array.isArray(bookingsData) ? bookingsData : (bookingsData.bookings || bookingsData.data || []);
            const payments = Array.isArray(paymentsData) ? paymentsData : (paymentsData.payments || paymentsData.data || []);
            const yachts = Array.isArray(yachtsData) ? yachtsData : (yachtsData.yachts || yachtsData.data || []);

            // Create a map of yacht IDs to yacht names
            const yachtMap = {};
            yachts.forEach(yacht => {
                yachtMap[yacht.id] = yacht;
            });

            // Create a map of booking IDs to payments (each booking can have one payment)
            // But also create a map of userId to all payments for that user
            const paymentMap = {};
            const userPaymentMap = {};
            payments.forEach(payment => {
                // Map by bookingId (one-to-one relationship)
                if (payment.bookingId) {
                    paymentMap[payment.bookingId] = payment;
                }
                // Also map by userId to track all payments for a user
                if (payment.userId) {
                    if (!userPaymentMap[payment.userId]) {
                        userPaymentMap[payment.userId] = [];
                    }
                    userPaymentMap[payment.userId].push(payment);
                }
            });

            // Get unique user IDs from bookings
            const userIds = [...new Set(bookings.map(b => b.userId).filter(Boolean))];

            // Fetch user info for each user
            const userPromises = userIds.map(async (userId) => {
                try {
                    const user = await userService.getUserById(userId);
                    return [userId, user];
                } catch (err) {
                    console.error(`Error fetching user ${userId}:`, err);
                    return [userId, { id: userId, name: "Unknown User", email: "" }];
                }
            });

            const userResults = await Promise.all(userPromises);
            const userMap = Object.fromEntries(userResults);

            // Group bookings by user and calculate customer data
            const customerMap = {};
            
            bookings.forEach(booking => {
                const userId = booking.userId;
                if (!userId) return;

                if (!customerMap[userId]) {
                    const user = userMap[userId] || {};
                    customerMap[userId] = {
                        userId,
                        name: user.fullName || user.name || user.username || "Unknown User",
                        email: user.email || "",
                        bookings: [],
                        totalSpent: 0,
                    };
                }

                const yacht = yachtMap[booking.yachtId] || {};
                const bookingPayment = paymentMap[booking.id] || null;
                
                // Calculate payment status for this specific booking
                let paymentStatus = "Pending";
                if (bookingPayment) {
                    if (bookingPayment.status === "COMPLETED") {
                        paymentStatus = "Paid";
                    } else if (bookingPayment.status === "FAILED") {
                        paymentStatus = "Failed";
                    } else if (bookingPayment.status === "REFUNDED") {
                        paymentStatus = "Refunded";
                    }
                }

                customerMap[userId].bookings.push({
                    bookingId: booking.id,
                    yachtName: yacht.name || `Yacht #${booking.yachtId}`,
                    yachtId: booking.yachtId,
                    price: booking.totalPrice || 0,
                    startDate: booking.startDate,
                    endDate: booking.endDate,
                    status: booking.status,
                    paymentStatus: paymentStatus,
                    paymentAmount: bookingPayment ? bookingPayment.amount : 0,
                });
            });

            // Calculate total spent from all payments for each user
            Object.keys(customerMap).forEach(userId => {
                const userPayments = userPaymentMap[userId] || [];
                const totalPaid = userPayments
                    .filter(p => p.status === "COMPLETED")
                    .reduce((sum, p) => sum + (p.amount || 0), 0);
                customerMap[userId].totalSpent = totalPaid;
            });

            // Convert to array and get the most recent booking for each customer
            const customersList = Object.values(customerMap).map(customer => {
                // Sort bookings by date (most recent first)
                const sortedBookings = [...customer.bookings].sort((a, b) => {
                    const dateA = new Date(a.startDate || a.endDate || 0);
                    const dateB = new Date(b.startDate || b.endDate || 0);
                    return dateB - dateA;
                });

                const latestBooking = sortedBookings[0] || {};

                // Determine deal tier based on total spending (from all payments)
                let deal = "Silver";
                if (customer.totalSpent >= 10000) {
                    deal = "Platinum";
                } else if (customer.totalSpent >= 5000) {
                    deal = "Gold";
                }
                
                // Determine stay status
                const now = new Date();
                const startDate = latestBooking.startDate ? new Date(latestBooking.startDate) : null;
                const endDate = latestBooking.endDate ? new Date(latestBooking.endDate) : null;
                
                let stay = "Upcoming";
                if (startDate && endDate) {
                    if (now < startDate) {
                        stay = "Upcoming";
                    } else if (now >= startDate && now <= endDate) {
                        stay = "Ongoing";
                    } else {
                        stay = "Finished";
                    }
                }

                // Count bookings with payments
                const paidBookings = customer.bookings.filter(b => b.paymentStatus === "Paid").length;
                const totalBookings = customer.bookings.length;

                return {
                    id: customer.userId,
                    name: customer.name,
                    email: customer.email,
                    yacht: latestBooking.yachtName || "N/A",
                    deal,
                    price: `$${customer.totalSpent.toLocaleString()}`, // Show total spent from all payments
                    stay,
                    status: latestBooking.status === "CONFIRMED" ? "Confirmed" :
                           latestBooking.status === "PENDING" ? "Pending" :
                           latestBooking.status === "CANCELLED" ? "Cancelled" :
                           latestBooking.status === "COMPLETED" ? "Completed" : "Pending",
                    payment: `${paidBookings}/${totalBookings} paid`, // Show payment count: "X/Y paid"
                    bookingId: latestBooking.bookingId,
                    totalBookings,
                    paidBookings,
                };
            });

            setCustomers(customersList);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load customers.");
            console.error("Error fetching customers:", err);
        } finally {
            setLoading(false);
        }
    };

    const updateBookingStatus = async (bookingId, status) => {
        try {
            await bookingService.updateBookingStatus(bookingId, status);
            await fetchCustomers(); // Refresh
        } catch (err) {
            console.error("Error updating booking status:", err);
            alert("Failed to update booking status");
        }
    };

    const confirmCancelCustomer = async () => {
        if (!cancelTarget) return;
        
        try {
            await bookingService.cancelBooking(cancelTarget.bookingId);
            await fetchCustomers(); // Refresh
            setCancelTarget(null);
        } catch (err) {
            console.error("Error cancelling booking:", err);
            alert("Failed to cancel booking");
        }
    };

    const filteredCustomers = useMemo(() => {
        return customers.filter((c) =>
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.email.toLowerCase().includes(search.toLowerCase()) ||
            c.yacht.toLowerCase().includes(search.toLowerCase())
        );
    }, [customers, search]);

    return (
        <AdminLayout>
            <div className="p-6">
                <h1 className="text-2xl font-semibold mb-6">Customers</h1>
                
                {error && (
                    <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400">
                        {error}
                    </div>
                )}

                <div className="flex flex-wrap gap-4 mb-6 items-end">
                    <div className="flex items-center justify-between w-full">
                        {/* Search */}
                        <div className="relative">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none"
                            />
                            <input
                                type="text"
                                placeholder="Search by name, email, yacht..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-[320px] bg-[#0a1f44] border border-[#1f2937] text-white placeholder-gray-300 rounded-md pl-10 pr-3 py-2 text-sm focus:outline-none hover:bg-[#102a5e]"
                            />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12 text-gray-400">
                        Loading customers...
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border border-[#1f2937] bg-[#111827]">
                        <table className="w-full text-sm">
                            <thead className="bg-[#0f172a] text-gray-400 text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-4 text-left">Full Name</th>
                                    <th className="px-4 py-4 text-left">Email</th>
                                    <th className="px-4 py-4 text-left">Yacht</th>
                                    <th className="px-4 py-4 text-left">Deal</th>
                                    <th className="px-4 py-4 text-left">Price</th>
                                    <th className="px-4 py-4 text-left">Stay</th>
                                    <th className="px-4 py-4 text-left">Status</th>
                                    <th className="px-4 py-4 text-left">Payment</th>
                                    <th className="px-4 py-4 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1f2937]">
                                {filteredCustomers.map((c) => (
                                    <tr
                                        key={c.id}
                                        className={`transition ${c.status === "Cancelled"
                                            ? "opacity-60 bg-red-900/10"
                                            : "hover:bg-[#102a5e]"
                                            }`}
                                    >
                                        <td className="px-4 py-4 font-medium">{c.name}</td>
                                        <td className="px-4 py-4 text-gray-400">{c.email}</td>
                                        <td className="px-4 py-4">{c.yacht}</td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${dealBadge[c.deal]}`}
                                            >
                                                {c.deal}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 font-semibold">{c.price}</td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${stayBadge[c.stay]}`}
                                            >
                                                {c.stay}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4">
                                            <select
                                                value={c.status}
                                                onChange={(e) => {
                                                    const statusMap = {
                                                        "Pending": "PENDING",
                                                        "Confirmed": "CONFIRMED",
                                                        "Cancelled": "CANCELLED",
                                                        "Completed": "CONFIRMED",
                                                    };
                                                    updateBookingStatus(c.bookingId, statusMap[e.target.value] || "PENDING");
                                                }}
                                                className={selectClass}
                                            >
                                                <option>Pending</option>
                                                <option>Confirmed</option>
                                                <option>Cancelled</option>
                                                <option>Completed</option>
                                            </select>
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                c.payment === "Paid" ? "bg-green-600/20 text-green-400" :
                                                c.payment === "Pending" ? "bg-orange-600/20 text-orange-400" :
                                                "bg-red-600/20 text-red-400"
                                            }`}>
                                                {c.payment}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 relative">
                                            <button
                                                onClick={() =>
                                                    setOpenActionId(openActionId === c.id ? null : c.id)
                                                }
                                                className="text-gray-400 hover:text-white text-xl"
                                            >
                                                ⋯
                                            </button>

                                            {openActionId === c.id && (
                                                <div className="absolute right-0 mt-2 w-40 bg-[#0f172a] border border-[#1f2937] rounded-md shadow-lg z-10">
                                                    <button
                                                        onClick={() => {
                                                            setCancelTarget(c);
                                                            setOpenActionId(null);
                                                        }}
                                                        disabled={c.status === "Cancelled"}
                                                        className={`block w-full text-left px-4 py-2 text-sm ${c.status === "Cancelled"
                                                            ? "text-gray-500 cursor-not-allowed"
                                                            : "text-red-400 hover:bg-[#102a5e]"
                                                            }`}
                                                    >
                                                        Cancel booking
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {filteredCustomers.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="px-4 py-6 text-center text-gray-400"
                                        >
                                            {loading ? "Loading..." : "No customers found"}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Cancel Confirmation Modal */}
            {cancelTarget && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                    <div className="bg-[#111827] rounded-xl w-full max-w-md p-6 border border-[#1f2937]">
                        <h2 className="text-lg font-semibold text-white mb-2">
                            Cancel booking
                        </h2>

                        <p className="text-sm text-gray-400 mb-6">
                            This booking for <span className="text-white">{cancelTarget.name}</span> will be
                            marked as <span className="text-red-400">Cancelled</span>.
                            This action cannot be undone.
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setCancelTarget(null)}
                                className="px-4 py-2 text-sm text-gray-300"
                            >
                                Keep booking
                            </button>

                            <button
                                onClick={confirmCancelCustomer}
                                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-500"
                            >
                                Cancel booking
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default Customer;
