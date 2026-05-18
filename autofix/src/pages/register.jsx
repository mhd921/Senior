import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Car,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  ShieldCheck,
} from "lucide-react";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name,
            email,
            password,
            phone,
            address,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Account created successfully");
        navigate("/");
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Server error");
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

      {/* Header */}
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
            Secure Registration
          </div>
        </div>
      </header>

      {/* Form */}
      <main className="relative z-10 flex min-h-[calc(100vh-88px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl md:p-12">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-center text-5xl font-black tracking-wide">
              REGISTER
            </h2>

            <p className="mt-3 text-center text-white/65">
              Create your AutoFix account to continue.
            </p>

            <form
              onSubmit={handleRegister}
              className="mt-10 grid gap-5 md:grid-cols-2"
            >
              {/* Full Name */}
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={full_name}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none focus:border-red-500"
                />
              </div>

              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none focus:border-red-500"
                />
              </div>

              {/* Phone */}
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none focus:border-red-500"
                />
              </div>

              {/* Address */}
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="text"
                  placeholder="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none focus:border-red-500"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none focus:border-red-500"
                />
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-red-400" />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-12 py-4 text-white placeholder:text-white/40 outline-none focus:border-red-500"
                />
              </div>

              {/* Terms */}
              <div className="md:col-span-2">
                <label className="flex items-center gap-2 text-sm text-white/60">
                  <input type="checkbox" required className="accent-red-500" />
                  I agree to the terms and conditions
                </label>
              </div>

              {/* Button */}
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-2xl bg-gradient-to-r from-red-700 via-red-500 to-red-700 py-4 text-xl font-black tracking-wide text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-60"
                >
                  {loading ? "Creating..." : "CREATE ACCOUNT"}
                </button>
              </div>
            </form>

            {/* Login Link */}
            <p className="mt-8 text-center text-white/60">
              Already have an account?{" "}
              <Link
                to="/"
                className="font-semibold text-red-400 hover:text-red-300"
              >
                Log In
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}