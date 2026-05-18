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

  <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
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
          className="rounded-2xl bg-gradient-to-r from-red-700 via-red-500 to-red-700 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-red-900/30 transition hover:scale-[1.02]"
        >
          Explore Cars
        </Link>

        <Link
          to="/service"
          className="rounded-2xl border border-white/15 bg-white/5 px-8 py-4 text-lg font-bold text-white/90 transition hover:bg-white/10"
        >
          Book Service
        </Link>
      </div>
    </div>
  </div>
</section>