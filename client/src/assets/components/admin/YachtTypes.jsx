import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Ship, Sailboat, Anchor, Crown } from "lucide-react";
import { yachtService } from "../../../services/yachtService";
import { bookingService } from "../../../services/bookingService";

const filters = ["Today", "Week", "Month"];
const icons = [Ship, Sailboat, Anchor, Crown];

const YachtTypes = () => {
    const [activeFilter, setActiveFilter] = useState("Week");
    const [yachts, setYachts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchYachtData();
    }, [activeFilter]);

    const fetchYachtData = async () => {
        try {
            setLoading(true);
            const [yachtModels, bookings] = await Promise.all([
                yachtService.getYachtModels(),
                bookingService.getAllBookings(),
            ]);

            const modelsList = Array.isArray(yachtModels) ? yachtModels : (yachtModels.yachts || yachtModels.data || []);
            const bookingsList = Array.isArray(bookings) ? bookings : (bookings.bookings || bookings.data || []);

            // Calculate date range based on filter
            const now = new Date();
            let startDate;
            let endDate;
            
            if (activeFilter === "Today") {
                startDate = new Date(now);
                startDate.setHours(0, 0, 0, 0);
                endDate = new Date(now);
                endDate.setHours(23, 59, 59, 999);
            } else if (activeFilter === "Week") {
                // Last 7 days including today
                endDate = new Date(now);
                endDate.setHours(23, 59, 59, 999);
                startDate = new Date(endDate);
                startDate.setDate(startDate.getDate() - 7);
                startDate.setHours(0, 0, 0, 0);
            } else { // Month
                // Last 30 days including today
                endDate = new Date(now);
                endDate.setHours(23, 59, 59, 999);
                startDate = new Date(endDate);
                startDate.setMonth(startDate.getMonth() - 1);
                startDate.setHours(0, 0, 0, 0);
            }

            // Process yacht models with availability data
            const yachtData = await Promise.all(modelsList.map(async (model, index) => {
                try {
                    // Get all variants (actual yacht instances) for this model
                    const variants = await yachtService.getYachtsByModel(model.modelName || model.name).catch(() => []);
                    const variantsList = Array.isArray(variants) ? variants : (variants.yachts || variants.data || []);
                    const activeVariants = variantsList.filter(v => !v.isDeleted);
                    const total = activeVariants.length;

                    // For "Today", use the API availability endpoint
                    if (activeFilter === "Today") {
                        const availability = await yachtService.getModelAvailability(model.modelName || model.name, new Date()).catch(() => null);
                        if (availability && availability.total !== undefined) {
                            return {
                                name: model.name,
                                modelName: model.modelName || model.name,
                                occupied: availability.occupied || 0,
                                total: availability.total || total,
                                price: model.price || 0,
                                icon: icons[index % icons.length],
                            };
                        }
                    }

                    // For Week/Month, calculate occupied yachts based on bookings that overlap with the period
                    // A yacht is occupied if it has ANY booking that overlaps with the selected period
                    let occupied = 0;
                    
                    for (const variant of activeVariants) {
                        // Check if this yacht has any active bookings that overlap with the period
                        const hasOverlappingBooking = bookingsList.some(booking => {
                            // Skip cancelled bookings
                            if (booking.status === "CANCELLED") return false;
                            
                            // Skip if booking is not for this yacht
                            if (booking.yachtId !== variant.id) return false;
                            
                            const bookingStart = new Date(booking.startDate);
                            const bookingEnd = new Date(booking.endDate);
                            
                            // Booking overlaps with period if:
                            // - Booking starts before period ends AND
                            // - Booking ends after period starts
                            return bookingStart <= endDate && bookingEnd >= startDate;
                        });
                        
                        // Also check if yacht status is RENTED or MAINTENANCE
                        const isUnavailable = variant.status === "RENTED" || variant.status === "MAINTENANCE";
                        
                        if (hasOverlappingBooking || isUnavailable) {
                            occupied++;
                        }
                    }

                    return {
                        name: model.name,
                        modelName: model.modelName || model.name,
                        occupied,
                        total,
                        price: model.price || 0,
                        icon: icons[index % icons.length],
                    };
                } catch (err) {
                    console.error(`Error processing model ${model.name}:`, err);
                    return {
                        name: model.name,
                        modelName: model.modelName || model.name,
                        occupied: 0,
                        total: 0,
                        price: model.price || 0,
                        icon: icons[index % icons.length],
                    };
                }
            }));

            setYachts(yachtData.filter(y => y.total > 0));
        } catch (err) {
            console.error("Error fetching yacht data:", err);
            setYachts([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10"
        >
            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">
                    Yacht Types
                </h3>

                {/* FILTERS */}
                <div className="flex gap-2 bg-white/5 rounded-xl p-1">
                    {filters.map(filter => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-3 py-1 text-xs rounded-lg transition
                                ${activeFilter === filter
                                    ? "bg-blue-500/20 text-blue-400"
                                    : "text-gray-400 hover:text-white"
                                }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* HORIZONTAL LIST */}
            {loading ? (
                <div className="flex gap-6 overflow-x-auto pb-2">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="min-w-[260px] bg-white/5 rounded-xl p-5 border border-white/10 animate-pulse">
                            <div className="h-4 bg-gray-700 rounded w-24 mb-4" />
                            <div className="h-2 bg-gray-700 rounded w-full mb-2" />
                            <div className="h-4 bg-gray-700 rounded w-32" />
                        </div>
                    ))}
                </div>
            ) : yachts.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                    No yacht data available
                </div>
            ) : (
                <div className="flex gap-6 overflow-x-auto pb-2 -mx-6 px-6" style={{ scrollbarWidth: 'thin' }}>
                    {yachts.map((yacht, index) => {
                        const percentage = Math.round(
                            (yacht.occupied / yacht.total) * 100
                        );
                        const Icon = yacht.icon;

                        return (
                            <motion.div
                                key={index}
                                whileHover={{ scale: 1.04 }}
                                onClick={() =>
                                    navigate(`/dashboard/yachts?type=${yacht.modelName || yacht.name}`)
                                }
                                className="min-w-[260px] bg-white/5 rounded-xl p-5 border border-white/10 cursor-pointer"
                            >
                            {/* TOP */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                        <Icon size={18} className="text-blue-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">
                                            {yacht.name}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {yacht.occupied}/{yacht.total} booked
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* PROGRESS */}
                            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-2">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${percentage}%` }}
                                    transition={{ duration: 0.8 }}
                                    className="h-full bg-gradient-to-r from-blue-400 to-blue-600"
                                />
                            </div>

                            {/* FOOTER */}
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>{percentage}% occupancy</span>
                                <span>${yacht.price.toLocaleString()}/day</span>
                            </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
};

export default YachtTypes;
