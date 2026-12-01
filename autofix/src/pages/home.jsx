import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Car,
  ShieldCheck,
  Clock3,
  BadgeDollarSign,
  Headphones,
  Users,
  Star,
} from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  const whyChooseUs = [
    {
      icon: ShieldCheck,
      title: "Trusted Vehicles",
      desc: "Our certified cars are inspected for quality and reliability.",
    },
    {
      icon: Clock3,
      title: "Fast Booking",
      desc: "Quick and easy online booking process.",
    },
    {
      icon: BadgeDollarSign,
      title: "Secure Payments",
      desc: "Safe and secure payment methods for peace of mind.",
    },
    {
      icon: Headphones,
      title: "Professional Support",
      desc: "Our team is ready to assist you anytime.",
    },
  ];

  const stats = [
    { icon: Car, value: "500+", label: "Cars Available" },
    { icon: Users, value: "1200+", label: "Happy Clients" },
    { icon: Headphones, value: "24/7", label: "Customer Support" },
    { icon: Star, value: "15+", label: "Premium Brands" },
  ];

  const brands = [
    { name: "BUGATTI", logo: "/images/brands/bugatti.png" },
    { name: "BMW", logo: "/images/brands/bmw.png" },
    { name: "MERCEDES BENZ", logo: "/images/brands/mercedes-benz.png" },
    { name: "AUDI", logo: "/images/brands/Audi.png" },
    { name: "CHEVROLET", logo: "/images/brands/chevrolet.png" },
    { name: "HONDA", logo: "/images/brands/honda.svg" },
    { name: "TOYOTA", logo: "/images/brands/toyota.png" },
    { name: "DODGE", logo: "/images/brands/dodge.png" },
    { name: "TESLA", logo: "/images/brands/tesla.png" },
    { name: "LEXUS", logo: "/images/brands/lexus.png" },
    { name: "KIA", logo: "/images/brands/kia.png" },
    { name: "NISSAN", logo: "/images/brands/nissan_PNG63.png" },
    { name: "JEEP", logo: "/images/brands/jeep.png" },
    { name: "PORSCHE", logo: "/images/brands/porshe.png" },
  ];

  return (
    <div className="min-h-screen bg-[#070707] text-white">
      <div className="fixed inset-0 -z-30 bg-black" />
      <div className="fixed inset-0 -z-20 bg-[radial-gradient(circle_at_top_right,rgba(255,0,0,0.14),transparent_25%),radial-gradient(circle_at_bottom_left,rgba(255,0,0,0.08),transparent_25%)]" />

      <header className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="flex w-full items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Car className="h-7 w-7 text-red-500" />
            <h1 className="text-3xl font-black tracking-tight">
              <span className="text-white">AUTO</span>
              <span className="bg-gradient-to-r from-red-500 via-red-400 to-red-700 bg-clip-text text-transparent">
                FIX
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 lg:flex">
              <Link to="/home" className="hover:text-red-400">
                Home
              </Link>
              <Link to="/rent" className="hover:text-red-400">
                Rent a Car
              </Link>
              <Link to="/buy" className="hover:text-red-400">
                Buy a Car
              </Link>
              <Link to="/my-purchases" className="hover:text-red-400">
                My Cars
              </Link>
              <Link to="/service" className="hover:text-red-400">
                Car Service
              </Link>
              <Link to="/insurance" className="hover:text-red-400">
                Insurance
              </Link>
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-bold text-red-300 transition hover:bg-red-500/20"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src="/images/home/hero-car.jpg"
            alt="Hero Car"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-red-950/35" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#070707]" />
        </div>

        <div className="w-full px-6 py-20 md:py-24">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-4 py-2 text-sm text-yellow-300">
              <Star className="h-4 w-4 fill-yellow-300 text-yellow-300" />
              Premium Auto Experience
            </p>

            <h2 className="text-5xl font-black leading-tight md:text-7xl">
              Welcome to <br />
              <span className="bg-gradient-to-r from-red-500 via-red-400 to-red-700 bg-clip-text text-transparent">
                AutoFix
              </span>
            </h2>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">
              Rent, buy, insure, and service your vehicle all in one smart
              platform. Find the best cars, trusted prices, easy booking, and
              premium support in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/buy"
                className="rounded-2xl bg-gradient-to-r from-white-700 via-white-500 to-white-700 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-red-900/30 transition hover:scale-[1.02]"
              >
                Explore Cars
              </Link>

              <Link
                to="/service"
                className="rounded-2xl border border-white/15 bg-white/5 px-8 py-4 text-lg font-bold text-white/90 transition hover:bg-white/10"
              >
                Book Service
              </Link>

              <Link
                to="/my-purchases"
                className="rounded-2xl border border-red-500/30 bg-red-500/10 px-8 py-4 text-lg font-bold text-red-300 transition hover:bg-red-500/15"
              >
                My Cars
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full px-6 py-8">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 px-8 py-8 backdrop-blur">
          <h3 className="text-4xl font-black">About AutoFix</h3>
          <p className="mt-4 text-lg leading-8 text-white/75">
            AutoFix is your smart automotive platform for renting, buying,
            maintaining, and protecting vehicles with one seamless experience.
          </p>
        </div>
      </section>

      <section className="w-full px-6 py-8">
        <h3 className="mb-8 text-center text-5xl font-black">Why Choose Us</h3>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {whyChooseUs.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[1.8rem] border border-white/10 bg-white/5 p-6 text-center backdrop-blur transition hover:border-red-500/30 hover:bg-white/[0.07]"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
                  <Icon className="h-8 w-8 text-red-400" />
                </div>

                <h4 className="text-2xl font-bold">{item.title}</h4>
                <p className="mt-3 text-white/70">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="w-full px-6 py-10">
        <h3 className="mb-8 text-center text-5xl font-black">How It Works</h3>

        <div className="grid gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur md:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-4 text-center xl:border-r xl:border-white/10 xl:last:border-r-0"
              >
                <Icon className="h-10 w-10 text-red-500" />
                <div>
                  <p className="text-4xl font-black text-red-400">
                    {item.value}
                  </p>
                  <p className="text-white/75">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="w-full px-6 py-8">
        <h3 className="text-center text-5xl font-black">
          Premium Brands We Offer
        </h3>

        <p className="mx-auto mt-4 max-w-3xl text-center text-lg text-white/75">
          Explore our trusted collection of premium and reliable automotive
          brands tailored to every lifestyle.
        </p>

        <div className="mt-10 grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur md:grid-cols-3 xl:grid-cols-6">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/20 px-4 py-6 text-center transition hover:border-red-500/30 hover:bg-white/[0.04]"
            >
              <img
                src={brand.logo}
                alt={brand.name}
                className="mb-4 h-14 w-14 object-contain"
              />
              <p className="text-sm font-bold tracking-wide text-white/90">
                {brand.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="w-full px-6 py-14">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 px-8 py-12 text-center backdrop-blur">
          <h3 className="text-5xl font-black">Ready to Get Started?</h3>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Find your perfect car or book a service with ease.
          </p>

          <Link
            to="/buy"
            className="mt-8 inline-block rounded-2xl bg-gradient-to-r from-red-700 via-red-500 to-red-700 px-10 py-4 text-xl font-black text-white shadow-lg shadow-red-900/30 transition hover:scale-[1.02]"
          >
            Get Started Now
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-white/50">
        © 2026 AutoFix. All rights reserved.
      </footer>
    </div>
  );
}