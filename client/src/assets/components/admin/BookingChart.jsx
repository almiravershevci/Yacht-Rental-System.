import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip
} from "recharts";
import { bookingService } from "../../../services/bookingService";

const BookingChart = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookingData();
    }, []);

    const fetchBookingData = async () => {
        try {
            setLoading(true);
            const bookingsData = await bookingService.getAllBookings();
            const bookingsList = Array.isArray(bookingsData) ? bookingsData : (bookingsData.bookings || bookingsData.data || []);

            // Get last 7 days
            const days = [];
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(date.getDate() - i);
                const dayStart = new Date(date);
                dayStart.setHours(0, 0, 0, 0);
                const dayEnd = new Date(date);
                dayEnd.setHours(23, 59, 59, 999);

                const dayBookings = bookingsList.filter(booking => {
                    const bookingDate = new Date(booking.createdAt || booking.startDate);
                    return bookingDate >= dayStart && bookingDate <= dayEnd && booking.status !== "CANCELLED";
                });

                const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                days.push({
                    day: dayNames[date.getDay()],
                    bookings: dayBookings.length,
                    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                });
            }

            setData(days);
        } catch (err) {
            console.error("Error fetching booking data:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10"
        >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-white">
                    Booking Overview
                </h3>
                <span className="text-xs text-gray-400">
                    Last 7 days
                </span>
            </div>

            {/* Chart */}
            {loading ? (
                <div className="h-56 flex items-center justify-center text-gray-400">
                    Loading booking data...
                </div>
            ) : data.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-gray-400">
                    No booking data available
                </div>
            ) : (
                <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <XAxis
                                dataKey="day"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#9CA3AF", fontSize: 12 }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#9CA3AF", fontSize: 12 }}
                            />
                            <Tooltip
                                cursor={{ fill: "rgba(255,255,255,0.05)" }}
                                contentStyle={{
                                    background: "#0b1437",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    borderRadius: "12px",
                                    color: "#fff",
                                }}
                                formatter={(value) => [value, "Bookings"]}
                                labelFormatter={(label, payload) => payload?.[0]?.payload?.date || label}
                            />
                            <Bar
                                dataKey="bookings"
                                radius={[8, 8, 0, 0]}
                                fill="#3b82f6"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </motion.div>
    );
};

export default BookingChart;
