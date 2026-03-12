import AdminLayout from "../../layouts/AdminLayout";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Filter } from "lucide-react";
import { bookingService } from "../../services/bookingService";
import { userService } from "../../services/userService";

const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [users, setUsers] = useState({}); // Cache user info by ID
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [cancelId, setCancelId] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [calendarView, setCalendarView] = useState("week");
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await bookingService.getAllBookings();
            const bookingsList = Array.isArray(data) ? data : (data.bookings || data.data || []);
            setBookings(bookingsList);

            // Fetch user info for bookings
            const userIds = [...new Set(bookingsList.map(b => b.userId).filter(Boolean))];
            const userPromises = userIds.map(async (userId) => {
                try {
                    const userProfile = await userService.getUserById(userId);
                    // UserProfile has fullName, phone, address, userId
                    // For email, we need to get it from the user data stored in bookings if available
                    const booking = bookingsList.find(b => b.userId === userId);
                    const user = booking?.user || {};
                    
                    return [userId, {
                        fullName: userProfile?.fullName || user?.fullName,
                        email: user?.email || "",
                        userId: userId,
                    }];
                } catch (err) {
                    console.error(`Error fetching user ${userId}:`, err);
                    // Try to get user info from booking data if available
                    const booking = bookingsList.find(b => b.userId === userId);
                    const user = booking?.user || {};
                    return [userId, { 
                        fullName: user?.fullName || user?.name || null,
                        email: user?.email || "",
                        userId: userId,
                    }];
                }
            });
            const userResults = await Promise.all(userPromises);
            const userMap = Object.fromEntries(userResults);
            setUsers(userMap);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load bookings.");
            console.error("Error fetching bookings:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatBookingData = (booking) => {
        const user = users[booking.userId] || booking.user || {};
        const startDate = booking.startDate ? new Date(booking.startDate).toISOString().split('T')[0] : "";
        const endDate = booking.endDate ? new Date(booking.endDate).toISOString().split('T')[0] : "";
        
        // Get user name from multiple possible fields
        const customerName = user.fullName || 
                            user.name || 
                            user.username || 
                            (user.email ? user.email.split('@')[0] : null) ||
                            `User #${booking.userId}`;
        
        return {
            id: booking.id,
            customer: customerName,
            customerEmail: user.email || "",
            yacht: booking.yacht?.name || `Yacht #${booking.yachtId}`,
            yachtId: booking.yachtId,
            startDate,
            endDate,
            status: booking.status === "CONFIRMED" ? "Confirmed" : booking.status === "PENDING" ? "Pending" : booking.status === "CANCELLED" ? "Cancelled" : booking.status || "Pending",
            price: booking.totalPrice || 0,
        };
    };

    const formattedBookings = useMemo(() => {
        return bookings.map(formatBookingData);
    }, [bookings, users]);

    // Helper functions
    const formatDate = (date) => {
        return date.toISOString().split('T')[0];
    };

    const getDateRange = () => {
        if (calendarView === "week") {
            const start = new Date(currentDate);
            const day = start.getDay();
            const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
            start.setDate(diff);
            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            return { start, end };
        } else {
            const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
            return { start, end };
        }
    };

    const getDaysInRange = () => {
        const { start, end } = getDateRange();
        const days = [];
        const current = new Date(start);

        while (current <= end) {
            days.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }
        return days;
    };

    const isDateInBooking = (date, booking) => {
        const dateStr = formatDate(date);
        return dateStr >= booking.startDate && dateStr <= booking.endDate;
    };

    const getBookingsForDate = (date) => {
        return formattedBookings.filter(b => isDateInBooking(date, b));
    };

    const navigateDate = (direction) => {
        const newDate = new Date(currentDate);
        if (calendarView === "week") {
            newDate.setDate(newDate.getDate() + (direction * 7));
        } else {
            newDate.setMonth(newDate.getMonth() + direction);
        }
        setCurrentDate(newDate);
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const confirmBooking = async (id) => {
        try {
            await bookingService.updateBookingStatus(id, "CONFIRMED");
            await fetchBookings(); // Refresh bookings
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to confirm booking.");
        }
    };

    const cancelBooking = async () => {
        if (!cancelId) return;
        
        try {
            await bookingService.updateBookingStatus(cancelId, "CANCELLED");
            await fetchBookings(); // Refresh bookings
            setCancelId(null);
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to cancel booking.");
        }
    };

    const deleteBooking = async () => {
        if (!deleteId) return;
        
        try {
            await bookingService.deleteBooking(deleteId);
            await fetchBookings(); // Refresh bookings
            setDeleteId(null);
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to delete booking.");
        }
    };

    const days = getDaysInRange();
    const { start, end } = getDateRange();

    const getDateLabel = () => {
        if (calendarView === "week") {
            return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
        } else {
            return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        }
    };

    const getYachtColor = (yachtName) => {
        const colors = {
            "Ocean Dream": "from-blue-500/20 to-cyan-500/20 border-blue-400/30",
            "Sea Breeze": "from-green-500/20 to-emerald-500/20 border-green-400/30",
            "Coral Whisper": "from-pink-500/20 to-rose-500/20 border-pink-400/30",
            "Aqua Horizon": "from-teal-500/20 to-cyan-500/20 border-teal-400/30",
            "Silver Current": "from-gray-500/20 to-slate-500/20 border-gray-400/30",
            "Midnight Pearl": "from-purple-500/20 to-indigo-500/20 border-purple-400/30",
            "Blue Majesty": "from-blue-600/20 to-blue-500/20 border-blue-500/30",
            "Golden Wave": "from-yellow-500/20 to-amber-500/20 border-yellow-400/30",
            "Royal Tide": "from-amber-600/20 to-orange-500/20 border-amber-500/30",
        };
        return colors[yachtName] || "from-gray-500/20 to-gray-400/20 border-gray-400/30";
    };

    const getStatusColor = (status) => {
        return status === "Confirmed"
            ? "bg-green-500/20 text-green-400 border-green-500/30"
            : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    };

    return (
        <AdminLayout>
            <div className="p-6">
                {/* HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent">
                        Booking Calendar
                    </h1>
                    <p className="text-gray-400 mt-2 flex items-center gap-2">
                        <CalendarIcon size={16} />
                        Manage and view all yacht reservations
                    </p>
                    {error && (
                        <div className="mt-4 bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                            {error}
                        </div>
                    )}
                </motion.div>

                {/* CALENDAR CONTROLS */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-6"
                >
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        {/* Date Navigation */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigateDate(-1)}
                                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-300 hover:scale-105"
                            >
                                <ChevronLeft size={20} className="text-gray-300" />
                            </button>

                            <div className="text-center min-w-[280px]">
                                <h3 className="text-lg font-semibold text-white">
                                    {getDateLabel()}
                                </h3>
                                {calendarView === "week" && (
                                    <p className="text-xs text-gray-400 mt-1">
                                        {start.toLocaleDateString('en-US', { weekday: 'long' })} - {end.toLocaleDateString('en-US', { weekday: 'long' })}
                                    </p>
                                )}
                            </div>

                            <button
                                onClick={() => navigateDate(1)}
                                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-300 hover:scale-105"
                            >
                                <ChevronRight size={20} className="text-gray-300" />
                            </button>

                            <button
                                onClick={goToToday}
                                className="px-4 py-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30 transition-all duration-300 text-sm font-medium"
                            >
                                Today
                            </button>
                        </div>

                        {/* View Toggle */}
                        <div className="flex items-center gap-3">
                            <Filter size={16} className="text-gray-400" />
                            <div className="flex gap-2 bg-white/5 rounded-xl p-1 border border-white/10">
                                {["week", "month"].map(view => (
                                    <button
                                        key={view}
                                        onClick={() => setCalendarView(view)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${calendarView === view
                                                ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30"
                                                : "text-gray-400 hover:text-white hover:bg-white/5"
                                            }`}
                                    >
                                        {view.charAt(0).toUpperCase() + view.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* CALENDAR GRID */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-6 overflow-x-auto"
                >
                    {calendarView === "week" ? (
                        <div className="grid grid-cols-7 gap-3 min-w-[900px]">
                            {days.map((day, idx) => {
                                const dayBookings = getBookingsForDate(day);
                                const isToday = formatDate(day) === formatDate(new Date());
                                const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                                return (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className={`bg-black/20 rounded-xl p-4 border ${isToday
                                                ? "border-yellow-500/50 bg-yellow-500/10"
                                                : "border-white/10"
                                            } ${isWeekend ? "opacity-90" : ""} min-h-[200px]`}
                                    >
                                        <div className="mb-3 pb-2 border-b border-white/10">
                                            <p className="text-xs text-gray-400 uppercase font-medium">
                                                {day.toLocaleDateString('en-US', { weekday: 'short' })}
                                            </p>
                                            <p className={`text-lg font-bold mt-1 ${isToday ? "text-yellow-400" : "text-white"
                                                }`}>
                                                {day.getDate()}
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            {dayBookings.length === 0 ? (
                                                <p className="text-xs text-gray-500 italic">
                                                    No bookings
                                                </p>
                                            ) : (
                                                dayBookings.map(booking => {
                                                    const isStart = formatDate(day) === booking.startDate;
                                                    const isEnd = formatDate(day) === booking.endDate;

                                                    return (
                                                        <motion.div
                                                            key={booking.id}
                                                            onClick={() => setSelectedBooking(booking)}
                                                            whileHover={{ scale: 1.02, x: 2 }}
                                                            className={`bg-gradient-to-r ${getYachtColor(booking.yacht)} border rounded-lg p-2 cursor-pointer transition-all duration-300 ${selectedBooking?.id === booking.id
                                                                    ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-black/20"
                                                                    : ""
                                                                }`}
                                                        >
                                                            <div className="flex items-start justify-between gap-1">
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-xs font-bold text-white truncate">
                                                                        {booking.yacht}
                                                                    </p>
                                                                    <p className="text-[10px] text-gray-300 mt-0.5">
                                                                        {booking.customer}
                                                                    </p>
                                                                    {(isStart || isEnd) && (
                                                                        <p className="text-[9px] text-gray-400 mt-1">
                                                                            {isStart && "Start"}
                                                                            {isStart && isEnd && " • "}
                                                                            {isEnd && "End"}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${getStatusColor(booking.status)}`}>
                                                                    {booking.status === "Confirmed" ? "✓" : "○"}
                                                                </span>
                                                            </div>
                                                        </motion.div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="min-w-[900px]">
                            {/* Month Header */}
                            <div className="grid grid-cols-7 gap-2 mb-2">
                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                                    <div key={day} className="text-center py-2">
                                        <p className="text-xs font-semibold text-gray-400 uppercase">
                                            {day}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Month Grid */}
                            <div className="grid grid-cols-7 gap-2">
                                {days.map((day, idx) => {
                                    const dayBookings = getBookingsForDate(day);
                                    const isToday = formatDate(day) === formatDate(new Date());
                                    const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                                    const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                                    return (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: idx * 0.01 }}
                                            className={`bg-black/20 rounded-lg p-2 border min-h-[120px] ${isToday
                                                    ? "border-yellow-500/50 bg-yellow-500/10"
                                                    : "border-white/10"
                                                } ${!isCurrentMonth ? "opacity-40" : ""} ${isWeekend ? "bg-black/30" : ""
                                                }`}
                                        >
                                            <p className={`text-sm font-semibold mb-1 ${isToday ? "text-yellow-400" : isCurrentMonth ? "text-white" : "text-gray-500"
                                                }`}>
                                                {day.getDate()}
                                            </p>

                                            <div className="space-y-1">
                                                {dayBookings.slice(0, 2).map(booking => (
                                                    <motion.div
                                                        key={booking.id}
                                                        onClick={() => setSelectedBooking(booking)}
                                                        whileHover={{ scale: 1.05 }}
                                                        className={`bg-gradient-to-r ${getYachtColor(booking.yacht)} border rounded p-1.5 cursor-pointer transition-all duration-300 ${selectedBooking?.id === booking.id
                                                                ? "ring-1 ring-blue-400"
                                                                : ""
                                                            }`}
                                                    >
                                                        <p className="text-[10px] font-bold text-white truncate">
                                                            {booking.yacht}
                                                        </p>
                                                        <p className={`text-[8px] mt-0.5 ${getStatusColor(booking.status)} px-1 py-0.5 rounded`}>
                                                            {booking.status === "Confirmed" ? "✓" : "○"}
                                                        </p>
                                                    </motion.div>
                                                ))}
                                                {dayBookings.length > 2 && (
                                                    <p className="text-[9px] text-gray-400 text-center">
                                                        +{dayBookings.length - 2} more
                                                    </p>
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* BOOKINGS TABLE */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold">All Bookings</h3>
                        <div className="flex items-center gap-4">
                            {loading && <p className="text-sm text-gray-400">Loading...</p>}
                            <p className="text-sm text-gray-400">
                                {formattedBookings.length} total booking{formattedBookings.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-gray-400 border-b border-white/10">
                                <tr>
                                    <th className="text-left py-3 px-2">Customer</th>
                                    <th className="text-left py-3 px-2">Yacht</th>
                                    <th className="text-left py-3 px-2">Start Date</th>
                                    <th className="text-left py-3 px-2">End Date</th>
                                    <th className="text-left py-3 px-2">Duration</th>
                                    <th className="text-left py-3 px-2">Status</th>
                                    <th className="text-left py-3 px-2">Price</th>
                                    <th className="text-left py-3 px-2">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading && formattedBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-8 text-gray-400">
                                            Loading bookings...
                                        </td>
                                    </tr>
                                ) : formattedBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-8 text-gray-400">
                                            No bookings found.
                                        </td>
                                    </tr>
                                ) : (
                                    formattedBookings.map((b, idx) => {
                                    const start = new Date(b.startDate);
                                    const end = new Date(b.endDate);
                                    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

                                    return (
                                        <motion.tr
                                            key={b.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className={`border-b border-white/5 hover:bg-white/5 transition-colors ${selectedBooking?.id === b.id
                                                    ? "bg-blue-500/10"
                                                    : ""
                                                }`}
                                            onClick={() => setSelectedBooking(b)}
                                        >
                                            <td className="py-3 px-2 font-medium">{b.customer}</td>
                                            <td className="py-3 px-2">
                                                <span className="px-2 py-1 rounded-lg text-xs bg-white/10">
                                                    {b.yacht}
                                                </span>
                                            </td>
                                            <td className="py-3 px-2 text-gray-300">
                                                {start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </td>
                                            <td className="py-3 px-2 text-gray-300">
                                                {end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </td>
                                            <td className="py-3 px-2 text-gray-400">
                                                {duration} day{duration !== 1 ? 's' : ''}
                                            </td>
                                            <td className="py-3 px-2">
                                                <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${getStatusColor(b.status)}`}>
                                                    {b.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-2 font-semibold text-blue-400">
                                                ${b.price}
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="flex gap-2">
                                                    {b.status !== "Confirmed" && b.status !== "Cancelled" && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                confirmBooking(b.id);
                                                            }}
                                                            className="px-3 py-1 text-xs rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-all duration-300"
                                                        >
                                                            Confirm
                                                        </button>
                                                    )}
                                                    {b.status !== "Cancelled" && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setCancelId(b.id);
                                                            }}
                                                            className="px-3 py-1 text-xs rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 transition-all duration-300"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDeleteId(b.id);
                                                        }}
                                                        className="px-3 py-1 text-xs rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all duration-300"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                }))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* SELECTED BOOKING DETAILS MODAL */}
                <AnimatePresence>
                    {selectedBooking && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedBooking(null)}
                            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-gradient-to-br from-[#0a0f1e] via-[#0f172a] to-[#0a0f1e] rounded-2xl border border-white/20 p-6 max-w-md w-full shadow-2xl"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-white">Booking Details</h3>
                                    <button
                                        onClick={() => setSelectedBooking(null)}
                                        className="text-gray-400 hover:text-white transition-colors"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">Yacht</p>
                                        <p className="text-lg font-semibold text-white">{selectedBooking.yacht}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">Customer</p>
                                        <p className="text-white">{selectedBooking.customer}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-400 mb-1">Start Date</p>
                                            <p className="text-white">{new Date(selectedBooking.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 mb-1">End Date</p>
                                            <p className="text-white">{new Date(selectedBooking.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center pt-4 border-t border-white/10">
                                        <div>
                                            <p className="text-xs text-gray-400 mb-1">Status</p>
                                            <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${getStatusColor(selectedBooking.status)}`}>
                                                {selectedBooking.status}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400 mb-1">Total Price</p>
                                            <p className="text-xl font-bold text-blue-400">${selectedBooking.price}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* CANCEL MODAL */}
                <AnimatePresence>
                    {cancelId && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-gradient-to-br from-[#0a0f1e] via-[#0f172a] to-[#0a0f1e] rounded-2xl border border-white/20 p-6 max-w-md w-full shadow-2xl"
                            >
                                <h3 className="font-bold text-lg mb-2 text-white">
                                    Cancel Booking?
                                </h3>
                                <p className="text-sm text-gray-400 mb-6">
                                    This will mark the booking as cancelled. The booking will remain in the system but with a cancelled status.
                                </p>

                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => setCancelId(null)}
                                        className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300"
                                    >
                                        No, Keep It
                                    </button>

                                    <button
                                        onClick={cancelBooking}
                                        className="px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 transition-all duration-300"
                                    >
                                        Yes, Cancel Booking
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* DELETE MODAL */}
                <AnimatePresence>
                    {deleteId && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-gradient-to-br from-[#0a0f1e] via-[#0f172a] to-[#0a0f1e] rounded-2xl border border-red-500/30 p-6 max-w-md w-full shadow-2xl"
                            >
                                <h3 className="font-bold text-lg mb-2 text-red-400">
                                    ⚠️ Permanently Delete Booking?
                                </h3>
                                <p className="text-sm text-gray-400 mb-2">
                                    This will <strong className="text-red-400">permanently delete</strong> the booking from the database.
                                </p>
                                <p className="text-sm text-gray-500 mb-6">
                                    Associated payments will also be deleted. This action <strong>cannot be undone</strong>.
                                </p>

                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => setDeleteId(null)}
                                        className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300"
                                    >
                                        No, Keep It
                                    </button>

                                    <button
                                        onClick={deleteBooking}
                                        className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all duration-300"
                                    >
                                        Yes, Delete Permanently
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </AdminLayout>
    );
};

export default Bookings;