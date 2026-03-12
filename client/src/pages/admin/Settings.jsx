import AdminLayout from "../../layouts/AdminLayout";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { userService } from "../../services/userService";
import { User, Lock, Bell, ShieldCheck } from "lucide-react";

const Settings = () => {
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, []);

  // Cleanup: Close all modals when component unmounts
  useEffect(() => {
    return () => {
      setMessage(null);
      setShowLogoutAllConfirm(false);
    };
  }, []);

  // Initialize profile from logged-in user
  const [profile, setProfile] = useState({
    name:
      user?.fullName ||
      user?.username ||
      (user?.email ? user.email.split("@")[0] : "User"),
    email: user?.email || "",
  });

  // Update profile when user changes
  useEffect(() => {
    if (user) {
      setProfile({
        name:
          user.fullName ||
          user.username ||
          (user.email ? user.email.split("@")[0] : "User"),
        email: user.email || "",
      });
    }
  }, [user]);

  const [preferences, setPreferences] = useState({
    notifications: true,
    autoConfirmBookings: false,
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [message, setMessage] = useState(null);
  const [previousProfile, setPreviousProfile] = useState(null);
  const [previousPasswords, setPreviousPasswords] = useState(null);
  const [showLogoutAllConfirm, setShowLogoutAllConfirm] = useState(false);
  const [sessionsRevoked, setSessionsRevoked] = useState(false);

  const sessions = [
    { device: "Chrome on Windows", location: "Kosovo", lastActive: "Now" },
    { device: "iPhone 14", location: "Germany", lastActive: "2 hours ago" },
  ];

  const activityLog = [
    "Profile updated",
    "Password changed",
    "Logged in from new device",
  ];

  /* ================= HANDLERS ================= */

  const saveProfile = async () => {
    setPreviousProfile(profile); // 👈 snapshot
    setLoadingProfile(true);
    setMessage(null);

    try {
      // Update profile via API
      await userService.updateMe({
        fullName: profile.name,
        email: profile.email,
      });

      setLoadingProfile(false);
      setMessage({
        type: "success",
        text: "Profile updated successfully.",
        undo: "profile",
      });

      setTimeout(() => setMessage(null), 4000);
    } catch (err) {
      setLoadingProfile(false);
      setMessage({
        type: "error",
        text:
          err.response?.data?.error ||
          err.message ||
          "Failed to update profile.",
      });

      setTimeout(() => setMessage(null), 4000);
    }
  };

  const changePassword = async () => {
    setMessage(null);

    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setMessage({ type: "error", text: "All password fields are required." });

      setTimeout(() => setMessage(null), 2000);
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setMessage({ type: "error", text: "New passwords do not match." });

      setTimeout(() => setMessage(null), 2000);
      return;
    }

    if (passwords.next.length < 6) {
      setMessage({ type: "error", text: "New password must be at least 6 characters long." });

      setTimeout(() => setMessage(null), 2000);
      return;
    }

    setPreviousPasswords(passwords); // Snapshot for undo
    setLoadingPassword(true);

    try {
      await userService.changePassword(passwords.current, passwords.next);

      setLoadingPassword(false);
      setPasswords({ current: "", next: "", confirm: "" });

      setMessage({
        type: "success",
        text: "Password changed successfully.",
        undo: "password",
      });

      setTimeout(() => setMessage(null), 4000);
    } catch (err) {
      setLoadingPassword(false);
      setMessage({
        type: "error",
        text:
          err.response?.data?.error ||
          err.message ||
          "Failed to change password. Please check your current password.",
      });

      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <AdminLayout>
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="text-gray-400 mt-1">
          Account, security & system preferences
        </p>
      </motion.div>

      {/* FEEDBACK MESSAGE */}
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key="message-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMessage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0b1437] w-96 p-6 rounded-2xl border border-white/10 shadow-2xl relative"
            >
              {/* CLOSE BUTTON */}
              <button
                onClick={() => setMessage(null)}
                className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center
                  text-gray-400 hover:text-white transition rounded
                  hover:bg-white/10"
                aria-label="Close"
              >
                ×
              </button>

              <div className="flex items-start gap-4 pr-6">
                {/* ICON */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
            ${
              message.type === "success"
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}
                >
                  {message.type === "success" ? "✓" : "!"}
                </div>

                {/* CONTENT */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white mb-1">
                    {message.type === "success"
                      ? "Action successful"
                      : "Action required"}
                  </h4>

                  <p className="text-sm text-gray-400 break-words">{message.text}</p>
                  {message.undo && (
                    <button
                      onClick={() => {
                        if (message.undo === "profile" && previousProfile) {
                          setProfile(previousProfile);
                        }

                        if (message.undo === "password" && previousPasswords) {
                          setPasswords(previousPasswords);
                        }

                        setMessage(null);
                      }}
                      className="mt-4 text-sm text-blue-400 hover:text-blue-300 transition"
                    >
                      Undo
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROFILE CARD */}
      <motion.div
        id="profile"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-6
                bg-white/5 backdrop-blur-xl
                p-6 rounded-2xl border border-white/10 mb-10"
      >
        <div
          className="w-16 h-16 rounded-full
                bg-blue-500/20 flex items-center justify-center
                text-xl font-semibold text-blue-400"
        >
          {(profile.name || "U").charAt(0).toUpperCase()}
        </div>

        <div>
          <h3 className="text-lg font-semibold">{profile.name}</h3>
          <p className="text-sm text-gray-400">{profile.email}</p>
        </div>
      </motion.div>

      {/* ACCOUNT SETTINGS */}
      <div
        className="bg-white/5 backdrop-blur-xl
            p-6 rounded-2xl border border-white/10 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <User size={18} className="text-blue-400" />
          <h3 className="font-semibold">Account</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="px-4 py-2 rounded-xl
                        bg-white/5 border border-white/10
                        text-white text-sm"
          />
          <input
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className="px-4 py-2 rounded-xl
                        bg-white/5 border border-white/10
                        text-white text-sm"
          />
        </div>

        <button
          onClick={saveProfile}
          disabled={loadingProfile}
          className="mt-6 px-5 py-2 rounded-xl
                    bg-blue-500/20 text-blue-400
                    hover:bg-blue-500/30 transition
                    disabled:opacity-50"
        >
          {loadingProfile ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* SECURITY */}
      <div
        className="bg-white/5 backdrop-blur-xl
            p-6 rounded-2xl border border-white/10 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck size={18} className="text-red-400" />
          <h3 className="font-semibold">Security</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.current}
            onChange={(e) =>
              setPasswords({ ...passwords, current: e.target.value })
            }
            className="px-4 py-2 rounded-xl
                        bg-white/5 border border-white/10
                        text-sm text-white"
          />
          <input
            type="password"
            placeholder="New password"
            value={passwords.next}
            onChange={(e) =>
              setPasswords({ ...passwords, next: e.target.value })
            }
            className="px-4 py-2 rounded-xl
                        bg-white/5 border border-white/10
                        text-sm text-white"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirm}
            onChange={(e) =>
              setPasswords({ ...passwords, confirm: e.target.value })
            }
            className="px-4 py-2 rounded-xl
                        bg-white/5 border border-white/10
                        text-sm text-white"
          />
        </div>

        <button
          onClick={changePassword}
          disabled={loadingPassword}
          className="mt-6 px-5 py-2 rounded-xl
                    bg-red-500/20 text-red-400
                    hover:bg-red-500/30 transition
                    disabled:opacity-50"
        >
          {loadingPassword ? "Updating..." : "Change Password"}
        </button>
      </div>

      {/* PREFERENCES */}
      <div
        className="bg-white/5 backdrop-blur-xl
            p-6 rounded-2xl border border-white/10"
      >
        <div className="flex items-center gap-3 mb-6">
          <Bell size={18} className="text-yellow-400" />
          <h3 className="font-semibold">Preferences</h3>
        </div>

        <div className="space-y-5 text-sm">
          <label className="flex justify-between items-center">
            <span>Email Notifications</span>
            <input
              type="checkbox"
              checked={preferences.notifications}
              onChange={() =>
                setPreferences((p) => ({
                  ...p,
                  notifications: !p.notifications,
                }))
              }
            />
          </label>

          <label className="flex justify-between items-center">
            <span>Auto-confirm Bookings</span>
            <input
              type="checkbox"
              checked={preferences.autoConfirmBookings}
              onChange={() =>
                setPreferences((p) => ({
                  ...p,
                  autoConfirmBookings: !p.autoConfirmBookings,
                }))
              }
            />
          </label>
        </div>
      </div>
      <div
        className="bg-white/5 backdrop-blur-xl
p-6 rounded-2xl border border-white/10 mt-8"
      >
        <h3 className="font-semibold mb-4">Active Sessions</h3>

        <div className="space-y-3 text-sm">
          {sessions.map((s, i) => (
            <div
              key={i}
              className="flex justify-between items-center
                border-b border-white/10 pb-2"
            >
              <div>
                <p className="font-medium">{s.device}</p>
                <p className="text-xs text-gray-400">
                  {s.location} • {s.lastActive}
                </p>
                <AnimatePresence>
                  {sessionsRevoked && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 mt-1 text-xs text-red-400"
                    >
                      <span className="text-lg leading-none">✕</span>
                      <span>Session revoked</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                disabled={sessionsRevoked}
                className={`text-sm px-3 py-1 rounded-xl transition
        ${
          sessionsRevoked
            ? "bg-white/5 text-gray-500 cursor-not-allowed"
            : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
        }`}
              >
                Log out
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={() => setShowLogoutAllConfirm(true)}
          className="mt-4 text-sm px-4 py-2 rounded-xl
        bg-red-500/20 text-red-400
        hover:bg-red-500/30"
        >
          Log out of all sessions
        </button>
      </div>
      <div
        className="bg-white/5 backdrop-blur-xl
p-6 rounded-2xl border border-white/10 mt-8 mb-10"
      >
        <h3 className="font-semibold mb-4">Activity Log</h3>

        <ul className="space-y-2 text-sm">
          {activityLog.map((log, i) => (
            <li
              key={i}
              className="text-gray-300
                border-b border-white/10 pb-2"
            >
              {log}
            </li>
          ))}
        </ul>
      </div>
      <AnimatePresence mode="wait">
        {showLogoutAllConfirm && (
          <motion.div
            key="logout-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLogoutAllConfirm(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0b1437] border border-white/10 rounded-2xl p-6 w-80 relative"
            >
              {/* CLOSE BUTTON */}
              <button
                onClick={() => setShowLogoutAllConfirm(false)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center
                  text-gray-400 hover:text-white transition rounded
                  hover:bg-white/10 text-2xl leading-none"
                aria-label="Close"
              >
                ×
              </button>
              <h3 className="text-lg font-semibold mb-2 pr-8">
                Log out of all devices?
              </h3>

              <p className="text-sm text-gray-400 mb-6">
                This will end all active sessions across devices.
              </p>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowLogoutAllConfirm(false)}
                  className="px-4 py-2 rounded-xl
                        text-gray-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  onClick={() => {
                    setShowLogoutAllConfirm(false);
                    setSessionsRevoked(true);

                    setMessage({
                      type: "success",
                      text: "All active sessions have been revoked.",
                    });

                    setTimeout(() => setMessage(null), 2000);
                  }}
                  className="px-4 py-2 rounded-xl
                        bg-red-500/20 text-red-400
                        hover:bg-red-500/30"
                >
                  Log out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default Settings;
