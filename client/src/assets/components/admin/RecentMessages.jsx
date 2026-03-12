import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const initialMessages = [
    {
        id: 1,
        name: "Albert Feka",
        email: "albert@gmail.com",
        message: "Hi, I would like more information about your services.",
        date: "2025-10-06",
        read: false,
    },
    {
        id: 2,
        name: "Mon Bugha",
        email: "mon@gmail.com",
        message: "Can you provide pricing details?",
        date: "2025-10-07",
        read: true,
    },
];

const RecentMessages = () => {
    const [messages, setMessages] = useState(initialMessages);
    const [confirmId, setConfirmId] = useState(null);

    const markAsRead = (id) => {
        setMessages(messages.map(m =>
            m.id === id ? { ...m, read: true } : m
        ));
    };

    const markAsUnread = (id) => {
        setMessages(messages.map(m =>
            m.id === id ? { ...m, read: false } : m
        ));
    };

    const deleteMessage = () => {
        setMessages(messages.filter(m => m.id !== confirmId));
        setConfirmId(null);
    };

    return (
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
            <h3 className="font-semibold mb-4">Recent Guest Messages</h3>

            <div className="space-y-4">
                {messages.map(msg => (
                    <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                        {/* HEADER */}
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium">
                                    {msg.name}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {msg.email}
                                </p>
                            </div>

                            <span
                                className={`text-xs px-2 py-1 rounded-lg
                                ${msg.read
                                        ? "bg-green-500/20 text-green-400"
                                        : "bg-yellow-500/20 text-yellow-400"
                                    }`}
                            >
                                {msg.read ? "Read" : "Unread"}
                            </span>
                        </div>

                        {/* MESSAGE */}
                        <p className="text-sm text-gray-300 mt-2 line-clamp-2">
                            {msg.message}
                        </p>

                        {/* FOOTER */}
                        <div className="flex justify-between items-center mt-3">
                            <span className="text-xs text-gray-400">
                                {msg.date}
                            </span>

                            <div className="flex gap-2 text-xs">
                                {!msg.read && (
                                    <button
                                        onClick={() => markAsRead(msg.id)}
                                        className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                                    >
                                        Mark as read
                                    </button>
                                )}

                                {msg.read && (
                                    <button
                                        onClick={() => markAsUnread(msg.id)}
                                        className="px-3 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                                    >
                                        Mark as unread
                                    </button>
                                )}

                                <button
                                    onClick={() => setConfirmId(msg.id)}
                                    className="px-3 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* CONFIRM DELETE MODAL */}
            <AnimatePresence>
                {confirmId && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            className="bg-[#0b1437] p-6 rounded-2xl border border-white/10 w-80"
                        >
                            <h4 className="text-lg font-semibold">
                                Delete message?
                            </h4>
                            <p className="text-sm text-gray-400 mt-2">
                                Do you want to delete this message?
                            </p>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    onClick={() => setConfirmId(null)}
                                    className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/20"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={deleteMessage}
                                    className="px-4 py-2 text-sm rounded-lg bg-red-500/30 text-red-400 hover:bg-red-500/40"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RecentMessages;
