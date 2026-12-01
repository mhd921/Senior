import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Fuel, MapPin, ShieldCheck, Sparkles, TimerReset } from "lucide-react";
import CarCardSlider from "../components/CarCardSlider";
import "./buy.css";

const API_BASE = "http://localhost:5000";

const rentalHighlights = [
  {
    title: "Flexible booking",
    description: "Choose daily or weekly rentals with instant confirmation.",
    icon: CalendarDays,
  },
  {
    title: "Roadside support",
    description: "24/7 support coverage during your trip for extra peace of mind.",
    icon: ShieldCheck,
  },
  {
    title: "Premium fleet",
    description: "Drive clean, modern, and carefully maintained vehicles.",
    icon: Sparkles,
  },
];

function resolveCustomerIdFromStorage() {
  const storedUser = localStorage.getItem("user");
  const parsedUser = storedUser ? JSON.parse(storedUser) : null;

  if (!parsedUser) {
    return null;
  }

  const role = typeof parsedUser.role === "string" ? parsedUser.role.toLowerCase() : "customer";
  if (role !== "customer") {
    return null;
  }

  return parsedUser.id ?? parsedUser.customer_id ?? null;
}

function formatAvailabilityStatus(value) {
  const normalized = String(value || "available").toLowerCase();

  if (normalized === "reserved") {
    return "Unavailable";
  }

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getAvailabilityColor(value) {
  const normalized = String(value || "available").toLowerCase();

  if (normalized === "available") {
    return "#43d17a";
  }

  if (normalized === "reserved") {
    return "#ffb347";
  }

  if (normalized === "rented") {
    return "#5ca8ff";
  }

  return "#ff6b6b";
}

export default function RentPage() {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [pickupLocation, setPickupLocation] = useState("Beirut Branch");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/cars`);

        if (!response.ok) {
          throw new Error("Unable to load rental cars.");
        }

        const data = await response.json();
        setCars(Array.isArray(data) ? data : []);
      } catch (fetchError) {
        console.error(fetchError);
        setError("Unable to load rental cars right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  const filteredCars = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    return cars.filter((car) => {
      const status = String(car.availability_status || "available").toLowerCase();
      if (status === "reserved") {
        return false;
      }

      const label = `${car.brand_name} ${car.model}`.toLowerCase();
      return label.includes(normalizedSearch);
    });
  }, [cars, search]);

  const selectedCar = useMemo(
    () => cars.find((car) => String(car.car_id) === String(selectedCarId)) || null,
    [cars, selectedCarId]
  );

  const rentalDays = useMemo(() => {
    if (!startDate || !endDate) {
      return 0;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = end.getTime() - start.getTime();

    if (Number.isNaN(diff) || diff < 0) {
      return 0;
    }

    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
  }, [startDate, endDate]);

  const dailyRate = selectedCar ? Math.max(45, Math.round(Number(selectedCar.price || 0) * 0.0025)) : 0;
  const estimatedTotal = rentalDays > 0 ? dailyRate * rentalDays : 0;
  const estimatedDeposit = estimatedTotal > 0 ? Math.round(estimatedTotal * 0.2) : 0;

  const handleBooking = async (event) => {
    event.preventDefault();
    setError("");

    const customerId = resolveCustomerIdFromStorage();

    if (!customerId) {
      setError("Please login as a customer before booking a rental car.");
      return;
    }

    if (!selectedCarId || !pickupLocation || !startDate || !endDate) {
      setError("Please complete the rental booking form.");
      return;
    }

    if (rentalDays <= 0) {
      setError("Please select a valid rental period.");
      return;
    }

    try {
      const availabilityResponse = await fetch(`${API_BASE}/api/cars/${selectedCarId}`);

      if (!availabilityResponse.ok) {
        setError("This car is no longer available");
        return;
      }

      const latestCar = await availabilityResponse.json();
      if (String(latestCar?.availability_status || "available").toLowerCase() !== "available") {
        setError("This car is no longer available");
        return;
      }
    } catch {
      setError("Unable to verify car availability right now. Please try again.");
      return;
    }

    const params = new URLSearchParams({
      customer_id: String(customerId),
      car_id: String(selectedCarId),
      start_date: startDate,
      end_date: endDate,
      total_price: String(estimatedTotal),
      deposit_amount: String(estimatedDeposit),
      pickup_location: pickupLocation,
      brand_name: String(selectedCar?.brand_name || ""),
      car_label: `${selectedCar?.brand_name || ""} ${selectedCar?.model || ""}`.trim(),
      car_image: String(selectedCar?.image || ""),
      fuel_type: String(selectedCar?.fuel_type || ""),
      transmission: String(selectedCar?.transmission || ""),
      seats: String(selectedCar?.seats || ""),
    });

    navigate(`/insurance?${params.toString()}`);
  };

  return (
    <div className="buy-page">
      <header className="buy-navbar">
        <div className="buy-logo">
          <span className="logo-auto">AUTO</span>
          <span className="logo-fix">FIX</span>
        </div>

        <nav className="buy-nav-links">
          <Link to="/home">Home</Link>
          <Link to="/rent" className="active-link">
            Rent a Car
          </Link>
          <Link to="/buy">Buy a Car</Link>
          <Link to="/my-purchases">My Purchases</Link>
          <Link to="/service">Car Service</Link>
          <Link to="/insurance">Insurance</Link>
        </nav>
      </header>

      <section className="buy-hero">
        <div className="buy-hero-overlay"></div>

        <div className="buy-hero-content">
          <div className="buy-hero-text">
            <h1>Rent a Car</h1>
            <p>
              Book a premium rental vehicle in minutes with transparent pricing, flexible pickup, and secure confirmation.
            </p>
          </div>
        </div>
      </section>

      <section style={{ width: "100%", margin: "0", padding: "40px 20px 20px" }}>
        <div className="rent-highlights-grid">
          {rentalHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "24px",
                  padding: "24px",
                }}
              >
                <div
                  style={{
                    width: "54px",
                    height: "54px",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,102,0,0.14)",
                    marginBottom: "16px",
                  }}
                >
                  <Icon size={24} color="#ff6600" />
                </div>
                <h3 style={{ margin: "0 0 10px", fontSize: "22px", color: "#fff" }}>{item.title}</h3>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.72)", lineHeight: "1.7" }}>
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ width: "100%", margin: "0", padding: "20px" }}>
        <div className="rent-main-layout">
          <div>
            <div style={{ marginBottom: "24px" }}>
              <input
                type="text"
                placeholder="Search rental cars by brand or model..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "18px",
                  color: "#fff",
                  padding: "16px 18px",
                  fontSize: "16px",
                  outline: "none",
                }}
              />
            </div>

            {loading ? (
              <p style={{ textAlign: "center", fontSize: "22px" }}>Loading rental fleet...</p>
            ) : filteredCars.length === 0 ? (
              <p style={{ textAlign: "center", fontSize: "22px" }}>No rental cars found.</p>
            ) : (
              <div className="rent-cars-grid">
                {filteredCars.map((car) => {
                  const carImages =
                    Array.isArray(car.images) && car.images.length > 0
                      ? car.images
                      : car.image
                        ? [car.image]
                        : [];

                  const rate = Math.max(45, Math.round(Number(car.price || 0) * 0.0025));
                  const isSelected = String(selectedCarId) === String(car.car_id);
                  const isAvailable = String(car.availability_status || "available").toLowerCase() === "available";

                  return (
                    <div
                      className="car-card"
                      key={car.car_id}
                      style={{
                        border: isSelected ? "1px solid #ff6600" : undefined,
                        boxShadow: isSelected ? "0 0 0 1px rgba(255,102,0,0.2)" : undefined,
                      }}
                    >
                      <div className="car-image-wrap">
                        <CarCardSlider
                          images={carImages}
                          name={`${car.brand_name} ${car.model}`}
                        />
                      </div>

                      <div className="car-card-body">
                        <h3>
                          {car.brand_name} {car.model}
                        </h3>

                        <p className="car-year">{car.year}</p>

                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "4px 10px",
                            borderRadius: "999px",
                            border: `1px solid ${getAvailabilityColor(car.availability_status)}55`,
                            color: getAvailabilityColor(car.availability_status),
                            fontSize: "12px",
                            fontWeight: 700,
                            marginBottom: "10px",
                          }}
                        >
                          {formatAvailabilityStatus(car.availability_status)}
                        </div>

                        <div className="car-meta">
                          <span>{Number(car.mileage).toLocaleString()} km</span>
                          <span>{car.transmission}</span>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "14px",
                            color: "#ddd",
                            fontSize: "14px",
                          }}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <Fuel size={16} />
                            {car.fuel_type}
                          </span>
                          <span>${rate}/day</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedCarId(String(car.car_id))}
                          className="details-btn"
                          disabled={!isAvailable}
                          style={
                            !isAvailable
                              ? {
                                  cursor: "not-allowed",
                                  opacity: 0.72,
                                  backgroundColor: "#2a2a2a",
                                }
                              : undefined
                          }
                        >
                          {isAvailable
                            ? isSelected
                              ? "Selected"
                              : "Rent This Car"
                            : formatAvailabilityStatus(car.availability_status)}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rent-booking-card">
            <h2 style={{ margin: "0 0 10px", fontSize: "34px", color: "#fff" }}>Rental Booking</h2>
            <p style={{ margin: "0 0 22px", color: "rgba(255,255,255,0.7)", lineHeight: "1.7" }}>
              Pick your vehicle, choose dates, and reserve instantly.
            </p>

            {error ? (
              <div style={messageErrorStyle}>{error}</div>
            ) : null}

            <form onSubmit={handleBooking} style={{ display: "grid", gap: "16px" }}>
              <select
                value={selectedCarId}
                onChange={(event) => setSelectedCarId(event.target.value)}
                style={inputStyle}
              >
                <option value="">Choose a rental car</option>
                {filteredCars.map((car) => {
                  const isAvailable = String(car.availability_status || "available").toLowerCase() === "available";

                  return (
                    <option key={car.car_id} value={car.car_id} disabled={!isAvailable}>
                      {car.brand_name} {car.model} ({formatAvailabilityStatus(car.availability_status)})
                    </option>
                  );
                })}
              </select>

              <div className="rent-date-grid">
                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(event) => {
                    const nextStartDate = event.target.value;
                    setStartDate(nextStartDate);
                    if (endDate && nextStartDate && endDate < nextStartDate) {
                      setEndDate(nextStartDate);
                    }
                  }}
                  style={inputStyle}
                />
                <input
                  type="date"
                  min={startDate || today}
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  style={inputStyle}
                />
              </div>

              <select
                value={pickupLocation}
                onChange={(event) => setPickupLocation(event.target.value)}
                style={inputStyle}
              >
                <option value="Beirut Branch">Beirut Branch</option>
                <option value="Jounieh Branch">Jounieh Branch</option>
                <option value="Airport Pickup">Airport Pickup</option>
                <option value="Door Delivery">Door Delivery</option>
              </select>

              <div style={summaryCardStyle}>
                <div style={summaryRowStyle}>
                  <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <TimerReset size={16} /> Rental days
                  </span>
                  <strong>{rentalDays || 0}</strong>
                </div>
                <div style={summaryRowStyle}>
                  <span>Daily rate</span>
                  <strong>${dailyRate || 0}</strong>
                </div>
                <div style={summaryRowStyle}>
                  <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <MapPin size={16} /> Pickup
                  </span>
                  <strong>{pickupLocation}</strong>
                </div>
                <div style={{ ...summaryRowStyle, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "14px" }}>
                  <span>Estimated total</span>
                  <strong>${estimatedTotal}</strong>
                </div>
                <div style={summaryRowStyle}>
                  <span>Estimated deposit</span>
                  <strong>${estimatedDeposit}</strong>
                </div>
              </div>

              {selectedCar ? (
                <div style={{ color: "rgba(255,255,255,0.76)", lineHeight: "1.7", fontSize: "14px" }}>
                  Selected car: <strong style={{ color: "#fff" }}>{selectedCar.brand_name} {selectedCar.model}</strong>
                  {" "}
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      border: `1px solid ${getAvailabilityColor(selectedCar.availability_status)}55`,
                      color: getAvailabilityColor(selectedCar.availability_status),
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    {formatAvailabilityStatus(selectedCar.availability_status)}
                  </span>
                </div>
              ) : null}

              <button
                type="submit"
                className="details-btn rent-submit-btn"
              >
                <span className="schedule-icon-badge">
                  <CalendarDays size={16} />
                </span>
                Continue to Insurance
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  border: "1px solid rgba(255,255,255,0.09)",
  background: "rgba(0,0,0,0.38)",
  color: "#fff",
  borderRadius: "18px",
  padding: "16px 18px",
  fontSize: "16px",
  outline: "none",
};

const summaryCardStyle = {
  display: "grid",
  gap: "14px",
  padding: "20px",
  borderRadius: "20px",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
};

const summaryRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "16px",
  color: "rgba(255,255,255,0.82)",
};

const messageErrorStyle = {
  marginBottom: "18px",
  padding: "14px 16px",
  borderRadius: "16px",
  background: "rgba(255, 82, 82, 0.12)",
  border: "1px solid rgba(255, 82, 82, 0.26)",
  color: "#ffb3b3",
};

