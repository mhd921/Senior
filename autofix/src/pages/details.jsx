import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Mail, MapPin, Zap, Gauge, Users, Cog, ShieldCheck } from "lucide-react";
import "./buy.css";
import CarCardSlider from "../components/CarCardSlider";

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/cars/${id}`);

        if (!response.ok) {
          throw new Error("Car not found");
        }

        const data = await response.json();
        setCar(data);
      } catch (err) {
        console.error("Error fetching car:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [id]);

  if (loading) {
    return (
      <div className="buy-page">
        <header className="buy-navbar">
          <div className="buy-logo">
            <span className="logo-auto">AUTO</span>
            <span className="logo-fix">FIX</span>
          </div>
        </header>

        <section
          style={{
            width: "100%",
            margin: "140px 0 60px",
            padding: "0 40px",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: "22px" }}>Loading car details...</p>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="buy-page">
        <header className="buy-navbar">
          <div className="buy-logo">
            <span className="logo-auto">AUTO</span>
            <span className="logo-fix">FIX</span>
          </div>
        </header>

        <section
          style={{
            width: "100%",
            margin: "140px 0 60px",
            padding: "0 40px",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: "22px", color: "#ff6b6b" }}>
            Error: {error}
          </p>

          <button
            onClick={() => navigate("/buy")}
            className="details-btn"
            style={{ maxWidth: "220px", margin: "20px auto 0" }}
          >
            Back to Buy Page
          </button>
        </section>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="buy-page">
        <header className="buy-navbar">
          <div className="buy-logo">
            <span className="logo-auto">AUTO</span>
            <span className="logo-fix">FIX</span>
          </div>
        </header>

        <section
          style={{
            width: "100%",
            margin: "140px 0 60px",
            padding: "0 40px",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: "22px" }}>Car not found</p>

          <button
            onClick={() => navigate("/buy")}
            className="details-btn"
            style={{ maxWidth: "220px", margin: "20px auto 0" }}
          >
            Back to Buy Page
          </button>
        </section>
      </div>
    );
  }

  const sliderImages = car.image
    ? [
        car.image,
        ...(Array.isArray(car.images)
          ? car.images.filter((imageUrl) => imageUrl && imageUrl !== car.image)
          : []),
      ]
    : Array.isArray(car.images) && car.images.length > 0
    ? car.images
    : ["/images/cars/default-car.jpg"];

  const destinationAddress = "Dekweneh Main Road";
  const availabilityRaw = String(car.availability_status || "available").toLowerCase();
  const availabilityLabel = availabilityRaw.charAt(0).toUpperCase() + availabilityRaw.slice(1);
  const availabilityColor =
    availabilityRaw === "available"
      ? "#43d17a"
      : availabilityRaw === "reserved"
      ? "#ffb347"
      : availabilityRaw === "rented"
      ? "#5ca8ff"
      : "#ff6b6b";

  const openGoogleMapsDirections = (origin) => {
    const params = new URLSearchParams({
      api: "1",
      destination: destinationAddress,
      travelmode: "driving",
    });

    if (origin) {
      params.set("origin", origin);
    }

    window.open(`https://www.google.com/maps/dir/?${params.toString()}`, "_blank", "noopener,noreferrer");
  };

  const handleOpenMapDirections = () => {
    if (!navigator.geolocation) {
      openGoogleMapsDirections();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const origin = `${position.coords.latitude},${position.coords.longitude}`;
        openGoogleMapsDirections(origin);
      },
      () => {
        openGoogleMapsDirections();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div
      className="details-page"
      style={{
        backgroundColor: "#0a0a0a",
        color: "#fff",
        minHeight: "100vh",
      }}
    >
      <header
        className="buy-navbar"
        style={{
          backgroundColor: "#1a1a1a",
          borderBottom: "1px solid #ff6600",
        }}
      >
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
          <Link to="/service">Car Service</Link>
          <Link to="/insurance">Insurance</Link>
        </nav>
      </header>

      <div
        style={{
          padding: "20px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <button
          onClick={() => navigate("/buy")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "#ff6600",
            color: "#fff",
            border: "none",
            padding: "10px 20px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          <ArrowLeft size={20} />
          Back
        </button>
      </div>

      <div style={{ width: "100%", margin: "0", padding: "40px 20px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#1a1a1a",
              borderRadius: "12px",
              overflow: "hidden",
              minHeight: "500px",
              position: "relative",
            }}
          >
            <CarCardSlider
              images={sliderImages}
              name={`${car.brand_name} ${car.model}`}
            />
          </div>

          <div>
            <h1 style={{ fontSize: "48px", fontWeight: "bold", marginBottom: "10px" }}>
              {car.brand_name} {car.model}
            </h1>

            <p style={{ fontSize: "18px", color: "#aaa", marginBottom: "30px" }}>
              {car.year} • {car.color_name}
            </p>

            <div
              style={{
                fontSize: "36px",
                fontWeight: "bold",
                color: "#ff6600",
                marginBottom: "30px",
              }}
            >
              ${Number(car.price).toLocaleString()}
            </div>

            <p
              style={{
                fontSize: "16px",
                lineHeight: "1.6",
                color: "#ccc",
                marginBottom: "30px",
              }}
            >
              {car.description}
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
                marginBottom: "30px",
              }}
            >
              <div
                style={{
                  backgroundColor: "#1a1a1a",
                  padding: "20px",
                  borderRadius: "10px",
                  border: "1px solid #333",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <Gauge size={20} style={{ color: "#ff6600" }} />
                  <span style={{ color: "#aaa", fontSize: "14px" }}>Mileage</span>
                </div>
                <p style={{ fontSize: "20px", fontWeight: "bold" }}>
                  {Number(car.mileage).toLocaleString()} km
                </p>
              </div>

              <div
                style={{
                  backgroundColor: "#1a1a1a",
                  padding: "20px",
                  borderRadius: "10px",
                  border: "1px solid #333",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <Cog size={20} style={{ color: "#ff6600" }} />
                  <span style={{ color: "#aaa", fontSize: "14px" }}>Transmission</span>
                </div>
                <p style={{ fontSize: "20px", fontWeight: "bold" }}>{car.transmission}</p>
              </div>

              <div
                style={{
                  backgroundColor: "#1a1a1a",
                  padding: "20px",
                  borderRadius: "10px",
                  border: "1px solid #333",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <Zap size={20} style={{ color: "#ff6600" }} />
                  <span style={{ color: "#aaa", fontSize: "14px" }}>Fuel Type</span>
                </div>
                <p style={{ fontSize: "20px", fontWeight: "bold" }}>{car.fuel_type}</p>
              </div>

              <div
                style={{
                  backgroundColor: "#1a1a1a",
                  padding: "20px",
                  borderRadius: "10px",
                  border: "1px solid #333",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <Users size={20} style={{ color: "#ff6600" }} />
                  <span style={{ color: "#aaa", fontSize: "14px" }}>Seats</span>
                </div>
                <p style={{ fontSize: "20px", fontWeight: "bold" }}>
                  {car.seats ? `${car.seats} Seats` : "N/A"}
                </p>
              </div>

              <div
                style={{
                  backgroundColor: "#1a1a1a",
                  padding: "20px",
                  borderRadius: "10px",
                  border: "1px solid #333",
                  gridColumn: "1 / -1",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <ShieldCheck size={20} style={{ color: "#ff6600" }} />
                  <span style={{ color: "#aaa", fontSize: "14px" }}>Availability Status</span>
                </div>
                <p style={{ fontSize: "20px", fontWeight: "bold", color: availabilityColor }}>
                  {availabilityLabel}
                </p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "15px" }}>
              {availabilityRaw === "available" ? (
                <Link
                  to={`/checkout/${car.car_id}`}
                  style={{
                    backgroundColor: "#ff6600",
                    color: "#fff",
                    textDecoration: "none",
                    border: "none",
                    padding: "16px",
                    borderRadius: "10px",
                    fontSize: "16px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                  }}
                >
                  Buy
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  style={{
                    backgroundColor: "#2a2a2a",
                    color: "#fff",
                    border: "none",
                    padding: "16px",
                    borderRadius: "10px",
                    fontSize: "16px",
                    fontWeight: "bold",
                    cursor: "not-allowed",
                    opacity: 0.8,
                  }}
                >
                  {availabilityLabel}
                </button>
              )}
            </div>

            <div
              style={{
                marginTop: "30px",
                padding: "20px",
                backgroundColor: "#1a1a1a",
                borderRadius: "10px",
                border: "1px solid #333",
              }}
            >
              <h3 style={{ marginBottom: "15px", fontSize: "18px", fontWeight: "bold" }}>
                Contact Information
              </h3>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  fontSize: "14px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Mail size={16} style={{ color: "#ff6600" }} />
                  <span>sales@autofix.com</span>
                </div>

                <button
                  type="button"
                  onClick={handleOpenMapDirections}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    color: "#fff",
                    textDecoration: "underline",
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    fontSize: "14px",
                    textAlign: "left",
                  }}
                >
                  <MapPin size={16} style={{ color: "#ff6600" }} />
                  <span>{destinationAddress}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="buy-footer" style={{ marginTop: "60px", borderTop: "1px solid #333" }}>
        © 2026 AutoFix. All rights reserved.
      </footer>
    </div>
  );
}