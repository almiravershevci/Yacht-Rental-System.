import AdminLayout from "../../layouts/AdminLayout";
import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { yachtService } from "../../services/yachtService";

const PIE_COLORS = ["#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];

const Reports = () => {
    const [range, setRange] = useState("30");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);
    const [yachts, setYachts] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [bookingsData, paymentsData, yachtsData] = await Promise.all([
                bookingService.getAllBookings(),
                paymentService.getAllPayments(),
                yachtService.getAllYachts(),
            ]);

            const bookingsList = Array.isArray(bookingsData) ? bookingsData : (bookingsData.bookings || bookingsData.data || []);
            const paymentsList = Array.isArray(paymentsData) ? paymentsData : (paymentsData.payments || paymentsData.data || []);
            const yachtsList = Array.isArray(yachtsData) ? yachtsData : (yachtsData.yachts || yachtsData.data || []);

            setBookings(bookingsList);
            setPayments(paymentsList);
            setYachts(yachtsList);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load data.");
            console.error("Error fetching report data:", err);
        } finally {
            setLoading(false);
        }
    };

    // Calculate date range based on selected range
    const getDateRange = () => {
        const now = new Date();
        let startDate;

        if (range === "7") {
            startDate = new Date(now);
            startDate.setDate(startDate.getDate() - 7);
        } else if (range === "30") {
            startDate = new Date(now);
            startDate.setDate(startDate.getDate() - 30);
        } else if (range === "90") {
            startDate = new Date(now);
            startDate.setMonth(startDate.getMonth() - 3);
        } else if (fromDate && toDate) {
            startDate = new Date(fromDate);
            return { startDate, endDate: new Date(toDate) };
        } else {
            startDate = new Date(now);
            startDate.setDate(startDate.getDate() - 30);
        }

        return { startDate, endDate: now };
    };

    // Filter data by date range
    const filteredData = useMemo(() => {
        const { startDate, endDate } = getDateRange();
        
        const filteredBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.createdAt || booking.startDate);
            return bookingDate >= startDate && bookingDate <= endDate;
        });

        const filteredPayments = payments.filter(payment => {
            const paymentDate = new Date(payment.createdAt);
            return paymentDate >= startDate && paymentDate <= endDate;
        });

        return { bookings: filteredBookings, payments: filteredPayments };
    }, [bookings, payments, range, fromDate, toDate]);

    // Calculate KPIs
    const kpiData = useMemo(() => {
        const { bookings: filteredBookings, payments: filteredPayments } = filteredData;

        const completedPayments = filteredPayments.filter(p => p.status === "COMPLETED");
        const revenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        const bookingsCount = filteredBookings.length;
        const avgBooking = bookingsCount > 0 ? revenue / bookingsCount : 0;
        
        const totalPayments = filteredPayments.length;
        const successfulPayments = completedPayments.length;
        const successRate = totalPayments > 0 ? (successfulPayments / totalPayments * 100) : 0;

        return {
            revenue: `$${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            bookings: bookingsCount.toString(),
            avgBooking: `$${avgBooking.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            successRate: `${successRate.toFixed(1)}%`,
        };
    }, [filteredData]);

    // Generate revenue trend data
    const revenueData = useMemo(() => {
        const { startDate, endDate } = getDateRange();
        const { payments: filteredPayments } = filteredData;

        if (range === "7") {
            // Daily data for 7 days
            const days = [];
            for (let i = 0; i < 7; i++) {
                const date = new Date(startDate);
                date.setDate(date.getDate() + i);
                const dayStart = new Date(date);
                dayStart.setHours(0, 0, 0, 0);
                const dayEnd = new Date(date);
                dayEnd.setHours(23, 59, 59, 999);

                const dayPayments = filteredPayments.filter(p => {
                    const paymentDate = new Date(p.createdAt);
                    return paymentDate >= dayStart && paymentDate <= dayEnd && p.status === "COMPLETED";
                });

                const revenue = dayPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                days.push({
                    label: `Day ${i + 1}`,
                    revenue: Math.round(revenue),
                });
            }
            return days;
        } else if (range === "30") {
            // Weekly data for 30 days (4 weeks)
            const weeks = [];
            for (let i = 0; i < 4; i++) {
                const weekStart = new Date(startDate);
                weekStart.setDate(weekStart.getDate() + (i * 7));
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekEnd.getDate() + 6);

                const weekPayments = filteredPayments.filter(p => {
                    const paymentDate = new Date(p.createdAt);
                    return paymentDate >= weekStart && paymentDate <= weekEnd && p.status === "COMPLETED";
                });

                const revenue = weekPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                weeks.push({
                    label: `Week ${i + 1}`,
                    revenue: Math.round(revenue),
                });
            }
            return weeks;
        } else {
            // Monthly data for 90 days (3 months)
            const months = [];
            for (let i = 0; i < 3; i++) {
                const monthStart = new Date(startDate);
                monthStart.setMonth(monthStart.getMonth() + i);
                monthStart.setDate(1);
                const monthEnd = new Date(monthStart);
                monthEnd.setMonth(monthEnd.getMonth() + 1);
                monthEnd.setDate(0);

                const monthPayments = filteredPayments.filter(p => {
                    const paymentDate = new Date(p.createdAt);
                    return paymentDate >= monthStart && paymentDate <= monthEnd && p.status === "COMPLETED";
                });

                const revenue = monthPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                months.push({
                    label: monthStart.toLocaleString('default', { month: 'short' }),
                    revenue: Math.round(revenue),
                });
            }
            return months;
        }
    }, [filteredData, range]);

    // Bookings per yacht
    const bookingsByYacht = useMemo(() => {
        const { bookings: filteredBookings } = filteredData;
        const yachtMap = {};

        yachts.forEach(yacht => {
            yachtMap[yacht.id] = yacht.name || `Yacht #${yacht.id}`;
        });

        const bookingsCount = {};
        filteredBookings.forEach(booking => {
            const yachtName = yachtMap[booking.yachtId] || `Yacht #${booking.yachtId}`;
            bookingsCount[yachtName] = (bookingsCount[yachtName] || 0) + 1;
        });

        return Object.entries(bookingsCount)
            .map(([name, bookings]) => ({ name, bookings }))
            .sort((a, b) => b.bookings - a.bookings)
            .slice(0, 10); // Top 10
    }, [filteredData, yachts]);

    // Payment status distribution
    const paymentStatusData = useMemo(() => {
        const { payments: filteredPayments } = filteredData;
        const statusCount = {
            COMPLETED: 0,
            PENDING: 0,
            FAILED: 0,
            REFUNDED: 0,
        };

        filteredPayments.forEach(payment => {
            const status = payment.status || "PENDING";
            if (statusCount[status] !== undefined) {
                statusCount[status]++;
            }
        });

        return [
            { name: "Paid", value: statusCount.COMPLETED },
            { name: "Pending", value: statusCount.PENDING },
            { name: "Failed", value: statusCount.FAILED },
            { name: "Refunded", value: statusCount.REFUNDED },
        ].filter(item => item.value > 0);
    }, [filteredData]);

    const applyCustomRange = () => {
        if (fromDate && toDate) {
            setRange("custom");
            fetchData();
        }
    };

    return (
        <AdminLayout>
            {/* HEADER */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h1 className="text-3xl font-semibold">Reports</h1>
                <p className="text-gray-400 mt-1">
                    Business analytics & performance overview
                </p>
            </motion.div>

            {error && (
                <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400">
                    {error}
                </div>
            )}

            {/* QUICK DATE FILTER */}
            <div className="flex flex-wrap gap-3 mb-6">
                {[
                    { label: "Last 7 days", value: "7" },
                    { label: "Last 30 days", value: "30" },
                    { label: "Last 90 days", value: "90" },
                ].map(btn => (
                    <button
                        key={btn.value}
                        onClick={() => setRange(btn.value)}
                        className={`px-4 py-2 rounded-xl text-sm transition
                        ${range === btn.value
                                ? "bg-blue-500/20 text-blue-400"
                                : "bg-white/5 text-gray-400 hover:text-white"
                            }`}
                    >
                        {btn.label}
                    </button>
                ))}

                {/* Custom Date Range */}
                <div className="flex gap-2 items-center">
                    <input
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                    <span className="text-gray-400">to</span>
                    <input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                    <button
                        onClick={applyCustomRange}
                        disabled={!fromDate || !toDate}
                        className="px-4 py-2 rounded-xl text-sm bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Apply
                    </button>
                </div>
            </div>

            {/* KPI SUMMARY */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 animate-pulse">
                            <div className="h-4 bg-gray-700 rounded w-24 mb-2" />
                            <div className="h-8 bg-gray-700 rounded w-32" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    {[
                        { label: "Total Revenue", value: kpiData.revenue },
                        { label: "Total Bookings", value: kpiData.bookings },
                        { label: "Avg. Booking Value", value: kpiData.avgBooking },
                        { label: "Payment Success Rate", value: kpiData.successRate },
                    ].map((kpi, i) => (
                        <motion.div
                            key={`${range}-${i}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                            className="bg-white/5 backdrop-blur-xl
                            p-6 rounded-2xl border border-white/10"
                        >
                            <p className="text-sm text-gray-400">{kpi.label}</p>
                            <h2 className="text-3xl font-semibold mt-2">
                                {kpi.value}
                            </h2>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* REVENUE TREND */}
            <div className="bg-white/5 backdrop-blur-xl
            p-6 rounded-2xl border border-white/10 mb-10">
                <h3 className="font-semibold mb-4">Revenue Over Time</h3>

                {loading ? (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                        Loading chart data...
                    </div>
                ) : (
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData}>
                                <XAxis 
                                    dataKey="label" 
                                    stroke="#94a3b8"
                                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                                    tickFormatter={(value) => `$${value}`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#0b1437",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        borderRadius: "12px",
                                    }}
                                    labelStyle={{ color: "#94a3b8" }}
                                    itemStyle={{ color: "#3b82f6" }}
                                    formatter={(value) => [`$${value.toLocaleString()}`, "Revenue"]}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: "#3b82f6" }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            {/* BOOKINGS + PAYMENTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* BOOKINGS PER YACHT */}
                <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
                    <h3 className="font-semibold mb-4">Bookings per Yacht</h3>

                    {loading ? (
                        <div className="h-64 flex items-center justify-center text-gray-400">
                            Loading...
                        </div>
                    ) : bookingsByYacht.length > 0 ? (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={bookingsByYacht}>
                                    <XAxis dataKey="name" stroke="#94a3b8" angle={-45} textAnchor="end" height={100} />
                                    <Tooltip
                                        cursor={{ fill: "rgba(255,255,255,0.04)" }}
                                        contentStyle={{
                                            backgroundColor: "#0b1437",
                                            borderRadius: "12px",
                                            border: "1px solid rgba(255,255,255,0.1)",
                                        }}
                                    />
                                    <Bar dataKey="bookings" fill="#38bdf8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">
                            No booking data available
                        </div>
                    )}
                </div>

                {/* PAYMENT STATUS DISTRIBUTION */}
                <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
                    <h3 className="font-semibold mb-4">Payment Status Distribution</h3>

                    {loading ? (
                        <div className="h-64 flex items-center justify-center text-gray-400">
                            Loading...
                        </div>
                    ) : paymentStatusData.length > 0 ? (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentStatusData}
                                        dataKey="value"
                                        nameKey="name"
                                        outerRadius={90}
                                        label={(entry) => `${entry.name}: ${entry.value}`}
                                        labelLine={false}
                                    >
                                        {paymentStatusData.map((_, i) => (
                                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#0b1437",
                                            borderRadius: "12px",
                                            border: "1px solid rgba(255,255,255,0.1)",
                                        }}
                                        formatter={(value, name) => [value, name]}
                                    />
                                    <text
                                        x="50%"
                                        y="50%"
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        fill="#94a3b8"
                                        fontSize={14}
                                        fontWeight="bold"
                                    >
                                        Total: {paymentStatusData.reduce((sum, item) => sum + item.value, 0)}
                                    </text>
                                </PieChart>
                            </ResponsiveContainer>
                            {/* Legend */}
                            <div className="mt-4 flex flex-wrap gap-4 justify-center">
                                {paymentStatusData.map((item, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                                        />
                                        <span className="text-gray-400">{item.name}</span>
                                        <span className="text-white font-medium">({item.value})</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">
                            No payment data available
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default Reports;
