import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Car, Mail, Lock, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          role,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");
      const data = isJson
        ? await response.json()
        : {
            success: false,
            message: "Unexpected response from server.",
          };

      if (!response.ok) {
        alert(data.message || "Login failed. Please try again.");
        return;
      }

      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        alert("Login successful");

        const loggedInRole = data?.user?.role || role;
        if (loggedInRole === "customer") {
          navigate("/home");
        } else if (loggedInRole === "admin") {
          navigate("/admin-dashboard");
        } else if (loggedInRole === "staff") {
          navigate("/staff-dashboard");
        } else {
          navigate("/");
        }
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert(
        "Cannot connect to login server. Please make sure the backend is running on http://localhost:5000."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1600&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
      <div className="absolute inset-0 bg-gradient-to-br from-black via-black/90 to-red-950/60" />

      <div className="absolute right-0 top-0 h-full w-72 bg-gradient-to-b from-red-500 to-red-900 opacity-90 [clip-path:polygon(30%_0,100%_0,75%_100%,0_100%)]" />
      <div className="absolute left-10 top-40 grid grid-cols-4 gap-3 opacity-70">
        {[...Array(16)].map((_, i) => (
          <div key={i} className="h-1.5 w-1.5 rounded-full bg-red-500" />
        ))}
      </div>

      <header className="relative z-10 border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-red-500/40 bg-red-600/10 p-2">
              <Car className="h-6 w-6 text-red-500" />
            </div>

            <h1 className="text-4xl font-black tracking-tight">
              <span className="text-white">AUTO</span>
              <span className="bg-gradient-to-r from-red-500 via-red-400 to-red-700 bg-clip-text text-transparent">
                FIX
              </span>
            </h1>
          </div>

          <div className="hidden items-center gap-3 rounded-full border border-red-500/20 bg-white/5 px-4 py-2 text-sm text-white/80 md:flex">
            <ShieldCheck className="h-4 w-4 text-red-400" />
            Secure Login
          </div>
        </div>
      </header>

      <main className="relative z-10 flex min-h-[calc(100vh-88px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl md:p-12">
          <div className="mx-auto max-w-md">
            <h2 className="text-center text-5xl font-black tracking-wide">
              LOGIN
            </h2>

            <p className="mt-3 text-center text-white/65">
              Enter your credentials to continue.
            </p>

            <form onSubmit={handleLogin} className="mt-10 space-y-5">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-white outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
              >
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-white/60">
                  <input type="checkbox" className="accent-red-500" />
                  Remember me
                </label>

                <a href="#" className="text-red-400 hover:text-red-300">
                  Forgot Password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-red-700 via-red-500 to-red-700 py-4 text-xl font-black tracking-wide text-white shadow-lg shadow-red-900/30 transition hover:scale-[1.02] disabled:opacity-60"
              >
                {loading ? "Logging in..." : "LOG IN"}
              </button>
            </form>

            <p className="mt-8 text-center text-white/60">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-red-400 hover:text-red-300"
              >
                Register Now
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}