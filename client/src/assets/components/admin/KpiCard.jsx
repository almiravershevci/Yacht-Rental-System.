import { motion } from "framer-motion";
import CountUp from "react-countup";

const KpiCard = ({ title, value, subtitle, icon: Icon }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.03 }}
            className="bg-white/5 backdrop-blur-xl
                 p-6 rounded-2xl
                 border border-white/10
                 shadow-lg"
        >
            {/* HEADER */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">
                    {title}
                </p>

                {Icon && (
                    <div className="w-10 h-10 rounded-xl
                          bg-blue-500/20
                          flex items-center justify-center">
                        <Icon size={18} className="text-blue-400" />
                    </div>
                )}
            </div>

            {/* VALUE */}
            <h2 className="text-3xl font-semibold mt-4 text-white">
                <CountUp end={value} duration={1.2} separator="," />
            </h2>

            {/* SUBTITLE */}
            {subtitle && (
                <p className="text-xs text-blue-400 mt-2">
                    {subtitle}
                </p>
            )}
        </motion.div>
    );
};

export default KpiCard;
