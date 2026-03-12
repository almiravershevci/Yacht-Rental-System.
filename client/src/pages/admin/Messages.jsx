import AdminLayout from "../../layouts/AdminLayout";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import {
    Mail,
    MailOpen,
    Trash2,
    Search,
    Star,
    Reply,
} from "lucide-react";
import { contactService } from "../../services/contactService";
import { PieChart, Pie, Cell, Tooltip } from "recharts";

const PIE_COLORS = ["#10b981", "#f59e0b", "#f43f5e"];

const Messages = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [selected, setSelected] = useState([]);
    const [sortBy, setSortBy] = useState("newest");
    const [replyTo, setReplyTo] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [sendingReply, setSendingReply] = useState(false);

    useEffect(() => {
        fetchMessages();
    }, []);

    // Cleanup: Close all modals when component unmounts
    useEffect(() => {
        return () => {
            setReplyTo(null);
            setDeleteId(null);
            setReplyText("");
        };
    }, []);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await contactService.getAllContacts();
            const contactsList = Array.isArray(data) ? data : (data.contacts || data.data || []);
            
            // Map contacts to message format
            const mappedMessages = contactsList.map(contact => ({
                id: contact.id,
                // Backend stores as 'name' (combined from firstName+lastName during creation)
                name: contact.name || "Unknown",
                email: contact.email || "",
                phone: contact.phone || "",
                message: contact.message || "",
                subject: contact.subject || "General Inquiry",
                // Read = not PENDING, Starred = not implemented in backend
                read: contact.status !== "PENDING",
                starred: false, // Not supported by backend status enum
                status: contact.status || "PENDING",
                replies: contact.response ? [{
                    id: 1,
                    text: contact.response,
                    createdAt: contact.respondedAt ? new Date(contact.respondedAt).toLocaleString() : "Unknown",
                }] : [],
                createdAt: contact.createdAt ? new Date(contact.createdAt).toLocaleString() : "Unknown",
            }));

            setMessages(mappedMessages);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load messages.");
            console.error("Error fetching messages:", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleRead = async (id) => {
        try {
            const message = messages.find(m => m.id === id);
            if (!message) return;

            // Backend statuses: PENDING, IN_PROGRESS, RESOLVED, CLOSED
            // Treat PENDING as unread, others as read
            const newStatus = message.status === "PENDING" ? "IN_PROGRESS" : "PENDING";
            await contactService.updateContactStatus(id, newStatus);
            await fetchMessages(); // Refresh
        } catch (err) {
            console.error("Error updating message status:", err);
            alert("Failed to update message status");
        }
    };

    const toggleStar = async (id) => {
        // Starred functionality not fully supported by backend (no STARRED status)
        // For now, just show a message
        alert("Star functionality is not yet implemented. Use status update instead.");
    };

    const deleteMessage = async () => {
        if (!deleteId) return;
        
        try {
            await contactService.deleteContact(deleteId);
            await fetchMessages(); // Refresh
            setDeleteId(null);
        } catch (err) {
            console.error("Error deleting message:", err);
            alert("Failed to delete message");
        }
    };

    const sendReply = async () => {
        if (!replyText.trim() || !replyTo) return;

        setSendingReply(true);
        try {
            await contactService.respondToContact(replyTo.id, {
                message: replyText,
                subject: `Re: ${replyTo.subject || "Your inquiry"}`,
            });
            await fetchMessages(); // Refresh
            setReplyText("");
            setReplyTo(null);
        } catch (err) {
            console.error("Error sending reply:", err);
            alert("Failed to send reply");
        } finally {
            setSendingReply(false);
        }
    };

    const filteredMessages = useMemo(() => {
        let filtered = messages;

        // Apply filter
        if (filter === "read") {
            filtered = filtered.filter(m => m.read);
        } else if (filter === "unread") {
            filtered = filtered.filter(m => !m.read);
        } else if (filter === "starred") {
            filtered = filtered.filter(m => m.starred);
        }

        // Apply search
        if (search) {
            filtered = filtered.filter(m =>
                m.name.toLowerCase().includes(search.toLowerCase()) ||
                m.email.toLowerCase().includes(search.toLowerCase()) ||
                m.message.toLowerCase().includes(search.toLowerCase()) ||
                (m.subject && m.subject.toLowerCase().includes(search.toLowerCase()))
            );
        }

        // Apply sort
        if (sortBy === "newest") {
            filtered = [...filtered].sort((a, b) => {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB - dateA;
            });
        } else if (sortBy === "oldest") {
            filtered = [...filtered].sort((a, b) => {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateA - dateB;
            });
        }

        return filtered;
    }, [messages, filter, search, sortBy]);

    const stats = {
        total: messages.length,
        unread: messages.filter(m => !m.read).length,
        starred: messages.filter(m => m.starred).length,
        responded: messages.filter(m => m.replies.length > 0).length,
    };

    const statusData = [
        { name: "Read", value: messages.filter(m => m.read && !m.starred).length },
        { name: "Starred", value: messages.filter(m => m.starred).length },
        { name: "Unread", value: messages.filter(m => !m.read).length },
    ];

    return (
        <AdminLayout>
            {/* HEADER */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-semibold">Messages</h1>
                <p className="text-gray-400 mt-1">
                    Guest communication inbox
                </p>
            </motion.div>

            {error && (
                <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400">
                    {error}
                </div>
            )}

            {/* STATS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                    { label: "Total Messages", value: stats.total },
                    { label: "Unread", value: stats.unread },
                    { label: "Starred", value: stats.starred },
                    { label: "Responded", value: stats.responded },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white/5 border border-white/10 rounded-2xl p-5"
                    >
                        <p className="text-sm text-gray-400">{stat.label}</p>
                        <h3 className="text-2xl font-semibold mt-1">
                            {stat.value}
                        </h3>
                    </motion.div>
                ))}
            </div>

            {/* FILTERS & SEARCH */}
            <div className="flex flex-wrap gap-4 mb-6">
                <div className="relative flex-1 min-w-[200px]">
                    <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder="Search messages..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                </div>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                    <option value="all">All Messages</option>
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="starred">Starred</option>
                </select>

                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                </select>
            </div>

            {/* STATUS CHART */}
            {messages.length > 0 && statusData.length > 0 && (
                <div className="mb-8 bg-white/5 border border-white/10 rounded-2xl p-6 overflow-hidden">
                    <h3 className="text-lg font-semibold mb-4">Message Status Distribution</h3>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8">
                        <div className="flex-shrink-0">
                            <PieChart width={280} height={280}>
                                <Pie
                                    data={statusData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    label={(entry) => entry.value > 0 ? `${entry.value}` : ''}
                                    labelLine={false}
                                >
                                    {statusData.map((_, i) => (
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
                                    Total: {statusData.reduce((sum, item) => sum + item.value, 0)}
                                </text>
                            </PieChart>
                        </div>
                        {/* Legend */}
                        <div className="flex flex-col gap-3 justify-center">
                            {statusData.map((item, i) => (
                                <div key={i} className="flex items-center gap-3 text-sm">
                                    <div
                                        className="w-4 h-4 rounded-full flex-shrink-0"
                                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                                    />
                                    <span className="text-gray-400 min-w-[80px]">{item.name}</span>
                                    <span className="text-white font-semibold">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* MESSAGE LIST */}
            {loading ? (
                <div className="text-center py-12 text-gray-400">
                    Loading messages...
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredMessages.map((m, i) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className={`p-5 rounded-2xl border backdrop-blur-xl
                            ${m.read
                                    ? "bg-white/5 border-white/10"
                                    : "bg-blue-500/10 border-blue-500/30"
                                }`}
                        >
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        <h4 className="font-semibold text-lg">
                                            {m.name}
                                        </h4>

                                        {!m.read && (
                                            <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400">
                                                New
                                            </span>
                                        )}

                                        {m.replies.length > 0 && (
                                            <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                                                Replied
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-sm text-gray-400 mb-2 break-words">
                                        {m.email} {m.phone && `• ${m.phone}`}
                                    </p>

                                    {m.subject && (
                                        <p className="text-sm font-medium text-gray-300 mb-2">
                                            Subject: {m.subject}
                                        </p>
                                    )}

                                    <p className="text-sm text-gray-300 mb-3 break-words whitespace-pre-wrap">
                                        {m.message}
                                    </p>

                                    {m.replies.length > 0 && (
                                        <div className="mt-4 pl-4 border-l-2 border-green-500/30">
                                            <p className="text-xs text-gray-400 mb-1 font-medium">Response:</p>
                                            {m.replies.map((reply, idx) => (
                                                <p key={idx} className="text-sm text-gray-300 break-words whitespace-pre-wrap">
                                                    {reply.text}
                                                </p>
                                            ))}
                                        </div>
                                    )}

                                    <p className="text-xs text-gray-500 mt-3">
                                        {m.createdAt}
                                    </p>
                                </div>

                                {/* ACTION ICONS */}
                                <div className="flex sm:flex-col gap-2 flex-shrink-0">
                                    {[
                                        {
                                            icon: Star,
                                            label: m.starred ? "Unstar" : "Star",
                                            action: () => toggleStar(m.id),
                                            color: m.starred ? "text-yellow-400" : "text-gray-400",
                                        },
                                        {
                                            icon: m.read ? MailOpen : Mail,
                                            label: m.read ? "Mark unread" : "Mark read",
                                            action: () => toggleRead(m.id),
                                        },
                                        {
                                            icon: Reply,
                                            label: "Reply",
                                            action: () => setReplyTo(m),
                                        },
                                        {
                                            icon: Trash2,
                                            label: "Delete",
                                            action: () => setDeleteId(m.id),
                                            danger: true,
                                        },
                                    ].map((btn, idx) => (
                                        <motion.button
                                            key={idx}
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={btn.action}
                                            className={`p-2.5 rounded-lg transition flex items-center justify-center
                                            ${btn.danger
                                                    ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                                                    : "bg-white/10 hover:bg-white/20 text-gray-300"
                                                } ${btn.color || ""}`}
                                            title={btn.label}
                                        >
                                            <btn.icon size={18} />
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {filteredMessages.length === 0 && (
                        <div className="text-center py-12 text-gray-400 bg-white/5 border border-white/10 rounded-2xl">
                            <Mail size={48} className="mx-auto mb-4 opacity-50" />
                            <p>{loading ? "Loading..." : "No messages found"}</p>
                        </div>
                    )}
                </div>
            )}

            {/* REPLY MODAL */}
            <AnimatePresence>
                {replyTo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => {
                            setReplyTo(null);
                            setReplyText("");
                        }}
                        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#111827] rounded-2xl w-full max-w-2xl p-6 border border-white/10 relative"
                        >
                            {/* CLOSE BUTTON */}
                            <button
                                onClick={() => {
                                    setReplyTo(null);
                                    setReplyText("");
                                }}
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center
                                  text-gray-400 hover:text-white transition rounded
                                  hover:bg-white/10 text-2xl leading-none"
                                aria-label="Close"
                            >
                                ×
                            </button>

                            <h3 className="text-xl font-semibold mb-4 pr-8">
                                Reply to {replyTo.name}
                            </h3>

                            <div className="mb-4 p-4 bg-white/5 rounded-xl">
                                <p className="text-sm text-gray-400 mb-2">Original message:</p>
                                <p className="text-gray-300">{replyTo.message}</p>
                            </div>

                            <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Type your reply..."
                                rows={6}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                            />

                            <div className="flex justify-end gap-3 mt-4">
                                <button
                                    onClick={() => {
                                        setReplyTo(null);
                                        setReplyText("");
                                    }}
                                    className="px-4 py-2 text-gray-300 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={sendReply}
                                    disabled={!replyText.trim() || sendingReply}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {sendingReply ? "Sending..." : "Send Reply"}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* DELETE CONFIRMATION */}
            <AnimatePresence>
                {deleteId && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setDeleteId(null)}
                        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#111827] rounded-2xl p-6 border border-white/10 max-w-md relative"
                        >
                            {/* CLOSE BUTTON */}
                            <button
                                onClick={() => setDeleteId(null)}
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center
                                  text-gray-400 hover:text-white transition rounded
                                  hover:bg-white/10 text-2xl leading-none"
                                aria-label="Close"
                            >
                                ×
                            </button>

                            <h3 className="text-xl font-semibold mb-2 pr-8">Delete Message?</h3>
                            <p className="text-gray-400 mb-6">
                                This action cannot be undone.
                            </p>
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setDeleteId(null)}
                                    className="px-4 py-2 text-gray-300 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={deleteMessage}
                                    className="px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-500"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

export default Messages;
