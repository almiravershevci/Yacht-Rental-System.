import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";
import { paymentService } from "../../../services/paymentService";

const RevenueChart = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRevenueData();
    }, []);

    const fetchRevenueData = async () => {
        try {
            setLoading(true);
            const paymentsData = await paymentService.getAllPayments();
            const paymentsList = Array.isArray(paymentsData) ? paymentsData : (paymentsData.payments || paymentsData.data || []);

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

                const dayPayments = paymentsList.filter(payment => {
                    const paymentDate = new Date(payment.createdAt);
                    return paymentDate >= dayStart && paymentDate <= dayEnd && payment.status === "COMPLETED";
                });

                const revenue = dayPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                
                const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                days.push({
                    day: dayNames[date.getDay()],
                    revenue: Math.round(revenue),
                    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                });
            }

            setData(days);
        } catch (err) {
            console.error("Error fetching revenue data:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white/5 backdrop-blur-xl
                 p-6 rounded-2xl
                 border border-white/10"
        >
            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-white">
                    Revenue Overview
                </h3>
                <span className="text-xs text-gray-400">
                    Last 7 days
                </span>
            </div>

            {/* CHART */}
            {loading ? (
                <div className="h-56 flex items-center justify-center text-gray-400">
                    Loading revenue data...
                </div>
            ) : data.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-gray-400">
                    No revenue data available
                </div>
            ) : (
                <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.6} />
                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>

                            <XAxis
                                dataKey="day"
                                tick={{ fill: "#9ca3af", fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                tick={{ fill: "#9ca3af", fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(value) => `$${value}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: "#0b1437",
                                    borderRadius: "12px",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    color: "#fff",
                                }}
                                formatter={(value) => [`$${value.toLocaleString()}`, "Revenue"]}
                                labelFormatter={(label, payload) => payload?.[0]?.payload?.date || label}
                            />

                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                fill="url(#revenueGradient)"
                                animationDuration={1200}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </motion.div>
    );
};

export default RevenueChart;
