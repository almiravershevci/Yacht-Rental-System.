import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";


const Topbar = () => {
    const navigate = useNavigate();
    return (
        <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-between items-center mb-8
           bg-white/5 backdrop-blur-xl
           border border-white/10
           rounded-2xl px-6 py-4"

        >
            <div>
                <h1 className="text-3xl font-semibold tracking-tight">
                    Welcome back, Admin
                </h1>
                <p className="text-sm text-gray-400 mt-1">
                    Administrative control panel & system overview
                </p>

            </div>

            <div
                onClick={() => navigate("/dashboard/settings")}


                className="flex items-center gap-4 cursor-pointer group"
            >
                <span className="text-sm text-gray-400 group-hover:text-white transition">
                    Admin
                </span>

                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center
                    group-hover:bg-blue-500/40 transition">
                    A
                </div>
            </div>

        </motion.div >
    );
};

export default Topbar;
