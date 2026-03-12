  import React, { useState } from "react";
  import { Link, useNavigate } from "react-router-dom";
  import yachtImage from "../../assets/pictures/homePage/ocean_dream.webp";
  import { useAuth } from "../../contexts/AuthContext";

  const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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
      const { email, password } = form;

      if (!email || !password) {
        setError("Please fill in all fields!");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await login({ email, password });
        
        // Handle MFA requirement
        if (result.mfaRequired) {
          setError("MFA is required. Please verify OTP. (MFA verification not yet implemented in frontend)");
          setLoading(false);
          return;
        }

        // Navigate based on user role or to homepage
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (user.role === "ADMIN" || user.role === "admin") {
          navigate("/dashboard", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      } catch (err) {
        console.error("Login error details:", {
          message: err.message,
          response: err.response,
          request: err.request,
          config: err.config,
        });
        
        let errorMessage = "Login failed. Please check your credentials.";
        
        if (err.response) {
          // Server responded with error status
          errorMessage = err.response.data?.error || 
                        err.response.data?.message ||
                        `Server error: ${err.response.status}`;
        } else if (err.request) {
          // Request made but no response received (network error, CORS, etc.)
          errorMessage = "Network error. Please check if the API server is running at http://localhost:8080 and CORS is configured correctly.";
        } else {
          // Something else happened
          errorMessage = err.message || errorMessage;
        }
        
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-gradient-to-br from-[#020713] via-[#0b1c3d] to-[#020713]">
        <div className="flex w-full max-w-6xl min-h-[80vh] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
          {/* LEFT SIDE - FORM */}
          <div className="flex flex-1 justify-center items-center px-6 py-12">
            <div className="w-full max-w-sm">
              <h1 className="text-3xl font-semibold text-white mb-2 tracking-wide">
                Welcome Back
              </h1>
              <p className="text-sm text-gray-300 mb-8">
                Log in to continue your premium journey
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <div className="text-left">
                  <label className="block text-sm text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    disabled={loading}
                  />
                </div>

                <div className="text-left">
                  <label className="block text-sm text-gray-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#007bff] to-[#0056b3] shadow-lg shadow-blue-500/30 hover:scale-[1.03] transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? "Logging in..." : "Log in Now"}
                </button>
              </form>

              {/* Divider */}
              <div className="relative text-center my-8 text-xs text-gray-300">
                <span className="px-3 relative z-10">OR</span>
                <div className="absolute left-0 top-1/2 w-full h-px bg-white/20" />
              </div>

              {/* Social icons */}
              <div className="flex justify-center gap-5 mb-6">
                {/* Google */}
                <button
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-[#db4437] to-[#c23321] hover:scale-110 transition"
                  aria-label="Login with Google"
                  onClick={handleGoogleLogin}

                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
                    <path d="M21.35 11.1h-9.18v2.98h5.29c-.23 1.24-.93 2.29-1.99 3.01v2.5h3.22c1.88-1.73 2.66-4.28 2.66-6.49 0-.62-.06-1.09-.1-1.5z" />
                    <path d="M12.17 21c2.7 0 4.96-.9 6.62-2.43l-3.22-2.5c-.89.6-2.03.96-3.4.96-2.61 0-4.82-1.76-5.61-4.13H3.24v2.6C4.9 18.98 8.24 21 12.17 21z" />
                    <path d="M6.56 12.9a5.94 5.94 0 010-3.8V6.5H3.24a9 9 0 000 8l3.32-1.6z" />
                    <path d="M12.17 5.07c1.47 0 2.78.5 3.82 1.5l2.86-2.86C17.12 2.08 14.86 1 12.17 1 8.24 1 4.9 3.02 3.24 6.5l3.32 2.6c.79-2.37 3-4.03 5.61-4.03z" />
                  </svg>
                </button>

                {/* Facebook */}
                <button
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-[#4267B2] to-[#345095] hover:scale-110 transition"
                  aria-label="Login with Facebook"
                  onClick={handleFacebookLogin}

                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
                    <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.326 24H12.82v-9.294H9.692V11.01h3.128V8.309c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.796.715-1.796 1.763v2.312h3.587l-.467 3.696h-3.12V24h6.116C23.403 24 24 23.403 24 22.674V1.326C24 .597 23.403 0 22.675 0z" />
                  </svg>
                </button>
              </div>

              <p className="mt-4 text-xs text-gray-300">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="text-blue-400 hover:underline">
                  Sign up now.
                </Link>
              </p>
            </div>
          </div>

          {/* RIGHT SIDE - IMAGE */}
          <div className="hidden lg:flex flex-1 relative">
            <img
              src={yachtImage}
              alt="Luxury Yacht"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="text-center px-8">
                <h2 className="text-3xl font-bold text-white mb-4">

                </h2>
                <p className="text-sm text-gray-200">

                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  export default Login;
