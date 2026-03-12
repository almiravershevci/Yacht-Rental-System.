import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import KpiCard from "../../assets/components/admin/KpiCard";
import RevenueChart from "../../assets/components/admin/RevenueChart";
import BookingChart from "../../assets/components/admin/BookingChart";
import YachtTypes from "../../assets/components/admin/YachtTypes";
import { useNavigate } from "react-router-dom";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { yachtService } from "../../services/yachtService";

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        bookingsToday: 0,
        revenueToday: 0,
        activeYachts: 0,
        availableYachts: 0,
        bookingsYesterday: 0,
        revenueChange: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            
            // Fetch all data in parallel
            const [bookings, payments, allYachts] = await Promise.all([
                bookingService.getAllBookings(),
                paymentService.getAllPayments(),
                yachtService.getAllYachts(), // Get all yacht instances, not just models
            ]);

            const bookingsList = Array.isArray(bookings) ? bookings : (bookings.bookings || bookings.data || []);
            const paymentsList = Array.isArray(payments) ? payments : (payments.payments || payments.data || []);
            const yachtsList = Array.isArray(allYachts) ? allYachts : (allYachts.yachts || allYachts.data || []);

            // Calculate today's date range
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            // Calculate yesterday's date range
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            // Bookings today (bookings CREATED today)
            const bookingsToday = bookingsList.filter(booking => {
                if (booking.status === "CANCELLED") return false;
                const bookingCreated = new Date(booking.createdAt);
                return bookingCreated >= today && bookingCreated < tomorrow;
            }).length;

            // Bookings yesterday (bookings CREATED yesterday)
            const bookingsYesterday = bookingsList.filter(booking => {
                if (booking.status === "CANCELLED") return false;
                const bookingCreated = new Date(booking.createdAt);
                return bookingCreated >= yesterday && bookingCreated < today;
            }).length;

            // Revenue today (from completed payments)
            const paymentsToday = paymentsList.filter(payment => {
                const paymentDate = new Date(payment.createdAt);
                return paymentDate >= today && paymentDate < tomorrow && payment.status === "COMPLETED";
            });
            const revenueToday = paymentsToday.reduce((sum, p) => sum + (p.amount || 0), 0);

            // Revenue yesterday
            const paymentsYesterday = paymentsList.filter(payment => {
                const paymentDate = new Date(payment.createdAt);
                return paymentDate >= yesterday && paymentDate < today && payment.status === "COMPLETED";
            });
            const revenueYesterday = paymentsYesterday.reduce((sum, p) => sum + (p.amount || 0), 0);

            // Calculate revenue change percentage
            const revenueChange = revenueYesterday > 0 
                ? ((revenueToday - revenueYesterday) / revenueYesterday * 100).toFixed(1)
                : revenueToday > 0 ? 100 : 0;

            // Filter out deleted yachts
            const activeYachtInstances = yachtsList.filter(y => !y.isDeleted);

            // Active yachts = all non-deleted yacht instances (regardless of status)
            const activeYachts = activeYachtInstances.length;

            // Available yachts = yacht instances that are AVAILABLE and not occupied by bookings today
            // Get yacht IDs that are currently booked (have active bookings that overlap with today)
            const bookedYachtIds = new Set(
                bookingsList
                    .filter(booking => {
                        if (booking.status === "CANCELLED") return false;
                        const bookingStart = new Date(booking.startDate);
                        const bookingEnd = new Date(booking.endDate);
                        // Booking overlaps with today if: start <= tomorrow AND end >= today
                        return bookingStart <= tomorrow && bookingEnd >= today;
                    })
                    .map(booking => booking.yachtId)
            );

            // Available = status is AVAILABLE AND not currently booked
            const availableYachts = activeYachtInstances.filter(y => 
                y.status === "AVAILABLE" && !bookedYachtIds.has(y.id)
            ).length;

            setStats({
                bookingsToday,
                revenueToday,
                activeYachts,
                availableYachts,
                bookingsYesterday,
                revenueChange: parseFloat(revenueChange),
            });
        } catch (err) {
            console.error("Error fetching dashboard stats:", err);
        } finally {
            setLoading(false);
        }
    };

    const bookingsChange = stats.bookingsYesterday > 0
        ? `+${stats.bookingsToday - stats.bookingsYesterday} since yesterday`
        : stats.bookingsToday > 0 ? "New today" : "No bookings";

    return (
        <AdminLayout>
            {/* HEADER ROW */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6">
                <h2 className="text-2xl font-semibold">
                    Dashboard
                </h2>

                <button
                    onClick={() => navigate("/")}
                    className="px-4 py-2 text-sm rounded-xl bg-white/5 border border-white/10 
                       text-gray-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap"
                >
                    ← Back to Homepage
                </button>
            </div>

            {/* KPI SECTION */}
            {loading ? (
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-pulse">
                            <div className="h-4 bg-gray-700 rounded w-24 mb-2" />
                            <div className="h-8 bg-gray-700 rounded w-16" />
                        </div>
                    ))}
                </section>
            ) : (
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                    <KpiCard 
                        title="Bookings Today" 
                        value={stats.bookingsToday} 
                        subtitle={bookingsChange} 
                    />
                    <KpiCard 
                        title="Revenue Today" 
                        value={`$${stats.revenueToday.toLocaleString()}`} 
                        subtitle={stats.revenueChange >= 0 ? `+${stats.revenueChange}%` : `${stats.revenueChange}%`} 
                    />
                    <KpiCard 
                        title="Active Yachts" 
                        value={stats.activeYachts} 
                    />
                    <KpiCard 
                        title="Available Yachts" 
                        value={stats.availableYachts} 
                    />
                </section>
            )}

            {/* YACHT TYPES */}
            <section className="mt-10">
                <YachtTypes />
            </section>

            {/* CHARTS */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
                <RevenueChart />
                <BookingChart />
            </section>
        </AdminLayout>
    );
};

export default Dashboard;
