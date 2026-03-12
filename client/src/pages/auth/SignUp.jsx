import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";

const SignUp = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    dob: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleGoogleLogin = () => {
    window.open("https://accounts.google.com", "_blank");
  };

  const handleFacebookLogin = () => {
    window.open("https://www.facebook.com/login", "_blank");
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(""); // Clear error on change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { username, email, phone, dob, password, confirmPassword } = form;

    if (!username) {
      setError("Please enter your username.");
      return;
    }
    if (!email) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phone || phone.length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!dob) {
      setError("Please select your date of birth.");
      return;
    }
    if (!password) {
      setError("Please enter a password.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!confirmPassword) {
      setError("Please confirm your password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and confirmation do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await register({
        username,
        email,
        phone,
        dob,
        password,
      });
      setSuccess(true);
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713]">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-8 md:p-10"
      >
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-semibold text-center text-white mb-2 tracking-wide"
        >
          Create Your Account
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-gray-300 mb-6"
        >
          Join a premium yacht experience
        </motion.p>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm mb-4"
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-500/20 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg text-sm mb-4"
          >
            Registration successful! Redirecting to login...
          </motion.div>
        )}

        {/* Social login */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-5 mb-6"
        >
          {/* Google */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            onClick={handleGoogleLogin}
            whileTap={{ scale: 0.95 }}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-[#db4437] to-[#c23321]"
            aria-label="Sign up with Google"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
              <path d="M21.35 11.1h-9.18v2.98h5.29c-.23 1.24-.93 2.29-1.99 3.01v2.5h3.22c1.88-1.73 2.66-4.28 2.66-6.49 0-.62-.06-1.09-.1-1.5z" />
              <path d="M12.17 21c2.7 0 4.96-.9 6.62-2.43l-3.22-2.5c-.89.6-2.03.96-3.4.96-2.61 0-4.82-1.76-5.61-4.13H3.24v2.6C4.9 18.98 8.24 21 12.17 21z" />
              <path d="M6.56 12.9a5.94 5.94 0 010-3.8V6.5H3.24a9 9 0 000 8l3.32-1.6z" />
              <path d="M12.17 5.07c1.47 0 2.78.5 3.82 1.5l2.86-2.86C17.12 2.08 14.86 1 12.17 1 8.24 1 4.9 3.02 3.24 6.5l3.32 2.6c.79-2.37 3-4.03 5.61-4.03z" />
            </svg>
          </motion.button>

          {/* Facebook */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            onClick={handleFacebookLogin}
            whileTap={{ scale: 0.95 }}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-[#4267B2] to-[#345095]"
            aria-label="Sign up with Facebook"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
              <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.326 24H12.82v-9.294H9.692V11.01h3.128V8.309c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.796.715-1.796 1.763v2.312h3.587l-.467 3.696h-3.12V24h6.116C23.403 24 24 23.403 24 22.674V1.326C24 .597 23.403 0 22.675 0z" />
            </svg>
          </motion.button>
        </motion.div>

        {/* OR divider */}
        <div className="relative text-center my-5 text-xs text-gray-300">
          <span className="px-3 relative z-10">OR</span>
          <div className="absolute left-0 top-1/2 w-full h-px bg-white/20" />
        </div>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {[
            { label: "Username", name: "username", type: "text" },
            { label: "Email", name: "email", type: "email" },
            { label: "Phone Number", name: "phone", type: "tel" },
            { label: "Date of Birth", name: "dob", type: "date" },
            { label: "Password", name: "password", type: "password" },
            { label: "Confirm Password", name: "confirmPassword", type: "password" },
          ].map((field, index) => (
            <motion.div
              key={field.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * index }}
            >
              <label className="block text-sm text-gray-300 mb-1">
                {field.label}
              </label>
              <input
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                type={field.type}
                disabled={loading || success}
                className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </motion.div>
          ))}

          <motion.button
            type="submit"
            disabled={loading || success}
            whileHover={!loading && !success ? { scale: 1.04 } : {}}
            whileTap={!loading && !success ? { scale: 0.97 } : {}}
            className="mt-6 w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#007bff] to-[#0056b3] shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : success ? "Account Created!" : "Create Account"}
          </motion.button>
        </form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-6 text-center text-xs text-gray-300"
        >
          <p>
            Already have an account?{" "}
            <Link to="/login" className="text-blue-400 hover:underline">
              Login
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default SignUp;
