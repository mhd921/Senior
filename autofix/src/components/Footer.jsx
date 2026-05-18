import { Link } from "react-router-dom";
import {
  Car,
  Facebook,
  Instagram,
  Twitter,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black text-white">
      {/* Top Section */}
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2">
              <Car className="h-6 w-6 text-red-500" />
            </div>

            <h2 className="text-3xl font-black tracking-tight">
              <span className="text-white">AUTO</span>
              <span className="text-red-500">FIX</span>
            </h2>
          </div>

          <p className="text-sm leading-7 text-white/60">
            Your all-in-one automotive platform for renting, buying,
            maintenance, and insurance.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 text-xl font-bold">Quick Links</h3>

          <ul className="space-y-3 text-white/60">
            <li>
              <Link to="/" className="hover:text-red-400">
                Home
              </Link>
            </li>
            <li>
              <Link to="/rent" className="hover:text-red-400">
                Rent a Car
              </Link>
            </li>
            <li>
              <Link to="/buy" className="hover:text-red-400">
                Buy a Car
              </Link>
            </li>
            <li>
              <Link to="/service" className="hover:text-red-400">
                Car Service
              </Link>
            </li>
            <li>
              <Link to="/insurance" className="hover:text-red-400">
                Insurance
              </Link>
            </li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="mb-5 text-xl font-bold">Support</h3>

          <ul className="space-y-3 text-white/60">
            <li>
              <Link to="/contact" className="hover:text-red-400">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-red-400">
                Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-red-400">
                Register
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 text-xl font-bold">Contact Info</h3>

          <div className="space-y-4 text-white/60">
            <p className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-red-500" />
              +1 555 123 4567
            </p>

            <p className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-red-500" />
              support@autofix.com
            </p>

            <p className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-red-500" />
              Texas, United States
            </p>
          </div>

          {/* Social */}
          <div className="mt-6 flex gap-3">
            <a
              href="#"
              className="rounded-xl border border-white/10 bg-white/5 p-3 hover:border-red-500 hover:text-red-400"
            >
              <Facebook className="h-4 w-4" />
            </a>

            <a
              href="#"
              className="rounded-xl border border-white/10 bg-white/5 p-3 hover:border-red-500 hover:text-red-400"
            >
              <Instagram className="h-4 w-4" />
            </a>

            <a
              href="#"
              className="rounded-xl border border-white/10 bg-white/5 p-3 hover:border-red-500 hover:text-red-400"
            >
              <Twitter className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10 px-6 py-5 text-center text-sm text-white/50">
        © 2026 AutoFix. All rights reserved.
      </div>
    </footer>
  );
}