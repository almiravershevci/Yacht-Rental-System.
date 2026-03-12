import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
    LayoutDashboard,
    Calendar,
    Sailboat,
    Users,
    CreditCard,
    Mail,
    BarChart,
    Settings,
} from "lucide-react";

const menu = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Bookings", icon: Calendar, path: "/dashboard/bookings" },
    { name: "Yachts", icon: Sailboat, path: "/dashboard/yachts" },
    { name: "Customers", icon: Users, path: "/dashboard/customers" },
    { name: "Payments", icon: CreditCard, path: "/dashboard/payments" },
    { name: "Messages", icon: Mail, path: "/dashboard/messages" },
    { name: "Reports", icon: BarChart, path: "/dashboard/reports" },
    { name: "Settings", icon: Settings, path: "/dashboard/settings" },
];

const Sidebar = () => {
    return (
        <motion.aside
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-64 min-h-screen
                 bg-[#0b1437]/80 backdrop-blur-xl
                 border-r border-white/10
                 hidden lg:flex flex-col"
        >
            {/* BRAND */}
            <div className="p-6">
                <h2 className="text-xl font-bold tracking-wide text-white">
                    YACHTERA
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                    Admin Dashboard
                </p>
            </div>

            {/* MENU */}
            <nav className="flex-1 px-4 space-y-1">
                {menu.map((item) => {
                    const Icon = item.icon;

                    return (
                        <motion.div
                            key={item.name}
                            whileHover={{ x: 4 }}
                            transition={{ type: "spring", stiffness: 300 }}
                        >
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `group flex items-center gap-3
                   px-4 py-3 rounded-xl text-sm font-medium transition
                   ${isActive
                                        ? "bg-blue-500/20 text-blue-400 shadow-lg"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                                    }`
                                }
                            >
                                <Icon
                                    size={18}
                                    className="transition
                             group-hover:text-white
                             text-gray-500"
                                />
                                <span>{item.name}</span>
                            </NavLink>
                        </motion.div>
                    );
                })}
            </nav>
        </motion.aside>
    );
};

export default Sidebar;
