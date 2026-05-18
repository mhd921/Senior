import { Link } from "react-router-dom";
import { Car } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 w-full z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Car className="h-6 w-6 text-red-500" />

          <h1 className="text-3xl font-black">
            <span className="text-white">AUTO</span>
            <span className="text-red-500">FIX</span>
          </h1>
        </div>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-8 text-white/80 font-medium">
          <Link to="/" className="hover:text-red-400">Home</Link>
          <Link to="/rent" className="hover:text-red-400">Rent a Car</Link>
          <Link to="/buy" className="hover:text-red-400">Buy a Car</Link>
          <Link to="/service" className="hover:text-red-400">Car Service</Link>
          <Link to="/insurance" className="hover:text-red-400">Insurance</Link>
          <Link to="/contact" className="hover:text-red-400">Contact</Link>
        </nav>

        {/* Button */}
        <Link
          to="/login"
          className="rounded-xl bg-gradient-to-r from-red-700 to-red-500 px-5 py-2 font-bold text-white hover:scale-105 transition"
        >
          Login
        </Link>
      </div>
    </header>
  );
}