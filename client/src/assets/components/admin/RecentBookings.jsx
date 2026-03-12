import { motion } from "framer-motion";

const bookings = [
    {
        customer: "John Doe",
        yacht: "Ocean Breeze",
        status: "Confirmed",
    },
    {
        customer: "Emily Stone",
        yacht: "Sea Horizon",
        status: "Pending",
    },
    {
        customer: "Michael Ross",
        yacht: "Blue Pearl",
        status: "Cancelled",
    },
];

const statusStyles = {
    Confirmed: "bg-green-500/20 text-green-400",
    Pending: "bg-yellow-500/20 text-yellow-400",
    Cancelled: "bg-red-500/20 text-red-400",
};

const RecentBookings = () => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/5 backdrop-blur-xl
                 p-6 rounded-2xl
                 border border-white/10"
        >
            {/* HEADER */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-white">
                    Recent Bookings
                </h3>
                <span className="text-xs text-gray-400">
                    Latest activity
                </span>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-gray-400 text-left border-b border-white/10">
                            <th className="py-2 font-medium">Customer</th>
                            <th className="py-2 font-medium">Yacht</th>
                            <th className="py-2 font-medium">Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {bookings.map((booking, index) => (
                            <motion.tr
                                key={index}
                                whileHover={{ backgroundColor: "rgba(255,255,255,0.04)" }}
                                transition={{ duration: 0.2 }}
                                className="cursor-pointer"
                            >
                                <td className="py-3 text-white">
                                    {booking.customer}
                                </td>
                                <td className="py-3 text-gray-300">
                                    {booking.yacht}
                                </td>
                                <td className="py-3">
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs font-medium
                    ${statusStyles[booking.status]}`}
                                    >
                                        {booking.status}
                                    </span>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

export default RecentBookings;
