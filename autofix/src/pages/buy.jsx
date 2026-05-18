import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./buy.css";
import { resolveMediaUrl } from "../utils/mediaUrl";

function formatAvailabilityStatus(value) {
  const normalized = String(value || "available").toLowerCase();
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

export default function BuyPage() {
  const [cars, setCars] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("");
  const [colorId, setColorId] = useState("");
  const [year, setYear] = useState("");
  const [priceRange, setPriceRange] = useState("");

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/cars");

        if (!response.ok) {
          throw new Error(`Failed to fetch cars. Status: ${response.status}`);
        }

        const data = await response.json();
        setCars(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching cars:", error);
        setCars([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchColors = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/colors");

        if (!response.ok) {
          throw new Error(`Failed to fetch colors. Status: ${response.status}`);
        }

        const data = await response.json();
        const normalized = Array.isArray(data)
          ? data
              .filter((item) => item?.color_id != null && item?.color_name)
              .map((item) => ({
                color_id: item.color_id,
                color_name: item.color_name,
              }))
          : [];
        setColors(normalized);
      } catch (error) {
        console.error("Error fetching colors:", error);
        const fallbackColors = [
          ...new Set(cars.map((car) => car.color_id).filter((id) => id != null)),
        ].map((id) => {
          const matchedCar = cars.find((car) => car.color_id === id);
          return {
            color_id: id,
            color_name: matchedCar?.color_name || `Color ${id}`,
          };
        });
        setColors(fallbackColors);
      }
    };

    fetchCars();
    fetchColors();
  }, []);

  useEffect(() => {
    if (colors.length > 0) {
      return;
    }

    const fallbackColors = [
      ...new Set(cars.map((car) => car.color_id).filter((id) => id != null)),
    ].map((id) => {
      const matchedCar = cars.find((car) => car.color_id === id);
      return {
        color_id: id,
        color_name: matchedCar?.color_name || `Color ${id}`,
      };
    });

    if (fallbackColors.length > 0) {
      setColors(fallbackColors);
    }
  }, [cars, colors]);

  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      const fullName = `${car.brand_name} ${car.model}`.toLowerCase();
      const matchSearch = fullName.includes(search.toLowerCase());

      const matchBrand = brand ? car.brand_name === brand : true;
      const matchColor = colorId ? String(car.color_id) === colorId : true;
      const matchYear = year ? String(car.year) === year : true;

      let matchPrice = true;
      const priceNumber = Number(car.price);

      if (priceRange === "20-40") {
        matchPrice = priceNumber >= 20000 && priceNumber <= 40000;
      } else if (priceRange === "40-60") {
        matchPrice = priceNumber > 40000 && priceNumber <= 60000;
      } else if (priceRange === "60+") {
        matchPrice = priceNumber > 60000;
      }

      return matchSearch && matchBrand && matchColor && matchYear && matchPrice;
    });
  }, [cars, search, brand, colorId, year, priceRange]);

  const resetFilters = () => {
    setSearch("");
    setBrand("");
    setColorId("");
    setYear("");
    setPriceRange("");
  };

  const uniqueBrands = [...new Set(cars.map((car) => car.brand_name).filter(Boolean))];
  const colorOptions = colors
    .filter((colorItem) => colorItem?.color_id != null && colorItem?.color_name)
    .sort((a, b) => Number(a.color_id) - Number(b.color_id));
  const uniqueYears = [...new Set(cars.map((car) => car.year).filter(Boolean))].sort(
    (a, b) => b - a
  );

  return (
    <div className="buy-page">
      <header className="buy-navbar">
        <div className="buy-logo">
          <span className="logo-auto">AUTO</span>
          <span className="logo-fix">FIX</span>
        </div>

        <nav className="buy-nav-links">
          <Link to="/home">Home</Link>
          <Link to="/rent">Rent a Car</Link>
          <Link to="/buy" className="active-link">
            Buy a Car
          </Link>
          <Link to="/my-purchases">My Purchases</Link>
          <Link to="/service">Car Service</Link>
          <Link to="/insurance">Insurance</Link>
        </nav>
      </header>

      <section className="buy-hero">
        <div className="buy-hero-overlay"></div>

        <div className="buy-hero-content">
          <div className="buy-hero-text">
            <h1>Buy a Car</h1>
            <p>
              Browse and purchase your dream car from our premium collection with trusted pricing.
            </p>
          </div>
        </div>
      </section>

      <section className="buy-filters-wrapper">
        <div className="buy-filters">
          <input
            type="text"
            placeholder="Search by make or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="">Brand</option>
            {uniqueBrands.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select value={colorId} onChange={(e) => setColorId(e.target.value)}>
            <option value="">Color</option>
            {colorOptions.map((item) => (
              <option key={item.color_id} value={String(item.color_id)}>
                {item.color_name} ({item.color_id})
              </option>
            ))}
          </select>

          <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
            <option value="">Price Range</option>
            <option value="20-40">$20,000 - $40,000</option>
            <option value="40-60">$40,000 - $60,000</option>
            <option value="60+">$60,000+</option>
          </select>

          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">Year</option>
            {uniqueYears.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button type="button" className="reset-btn" color="yellow" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </section>

      <section className="buy-cars-section">
        {loading ? (
          <p style={{ textAlign: "center", fontSize: "22px" }}>Loading cars...</p>
        ) : filteredCars.length === 0 ? (
          <p style={{ textAlign: "center", fontSize: "22px" }}>No cars found.</p>
        ) : (
          <div className="cars-grid">
            {filteredCars.map((car) => {
              const mainImage =
                car.image
                  ? resolveMediaUrl(car.image)
                  : Array.isArray(car.images) && car.images.length > 0
                  ? resolveMediaUrl(car.images[0])
                  : "/images/cars/default-car.jpg";
              const isAvailable = String(car.availability_status || "available").toLowerCase() === "available";

              return (
                <div className="car-card" key={car.car_id}>
                  <div className="car-image-wrap">
                    <img
                      src={mainImage}
                      alt={`${car.brand_name} ${car.model}`}
                      className="car-image"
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

                    <div className="car-price">
                      ${Number(car.price).toLocaleString()}
                    </div>

                    {isAvailable ? (
                      <Link to={`/details/${car.car_id}`} className="details-btn">
                        Buy This Car
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="details-btn"
                        disabled
                        style={{
                          cursor: "not-allowed",
                          opacity: 0.72,
                          backgroundColor: "#2a2a2a",
                        }}
                      >
                        {formatAvailabilityStatus(car.availability_status)}
                      </button>
                    )}

                    <Link to={`/details/${car.car_id}`} style={{ color: "#bbb", fontSize: "13px", textDecoration: "none", textAlign: "center" }}>
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <footer className="buy-footer">
        © 2026 AutoFix. All rights reserved.
      </footer>
    </div>
  );
}