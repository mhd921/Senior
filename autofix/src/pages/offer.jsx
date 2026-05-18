import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./buy.css";

export default function OfferPage() {
  const { id } = useParams();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/cars/${id}`);
        const data = await response.json();
        setCar(data);
      } catch (error) {
        console.error("Error fetching car:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Your offer has been submitted successfully.");
  };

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
          <h1>Loading...</h1>
        </section>
      </div>
    );
  }

  if (!car || car.message) {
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
          <h1 style={{ fontSize: "54px", marginBottom: "20px" }}>
            Car Not Found
          </h1>

          <Link
            to="/buy"
            className="details-btn"
            style={{ maxWidth: "220px", margin: "0 auto" }}
          >
            Back to Buy Page
          </Link>
        </section>
      </div>
    );
  }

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
          <Link to="/my-purchases">My Cars</Link>
          <Link to="/service">Car Service</Link>
          <Link to="/insurance">Insurance</Link>
        </nav>
      </header>

      <section
        style={{
          width: "100%",
          margin: "130px 0 60px",
          padding: "0 40px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "30px",
            alignItems: "start",
          }}
        >
          <div
            style={{
              border: "1px solid rgba(255,60,60,0.14)",
              borderRadius: "32px",
              background: "rgba(255,255,255,0.035)",
              boxShadow: "0 0 24px rgba(255,0,0,0.05)",
              overflow: "hidden",
            }}
          >
            <img
              src={car.image}
              alt={`${car.brand_name} ${car.model}`}
              style={{
                width: "100%",
                height: "340px",
                objectFit: "cover",
                display: "block",
              }}
            />

            <div style={{ padding: "24px" }}>
              <h2 style={{ fontSize: "34px", margin: "0 0 12px", fontWeight: "900" }}>
                {car.brand_name} {car.model}
              </h2>

              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "10px" }}>
                Year: {car.year}
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "10px" }}>
                Mileage: {car.mileage} km
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "10px" }}>
                Transmission: {car.transmission}
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "10px" }}>
                Fuel: {car.fuel_type}
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "10px" }}>
                Color: {car.color_name}
              </p>

              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "900",
                  color: "#ff4848",
                  marginTop: "20px",
                }}
              >
                ${Number(car.price).toLocaleString()}
              </div>
            </div>
          </div>

          <div
            style={{
              border: "1px solid rgba(255,60,60,0.14)",
              borderRadius: "32px",
              background: "rgba(255,255,255,0.035)",
              boxShadow: "0 0 24px rgba(255,0,0,0.05)",
              padding: "30px",
            }}
          >
            <h2 style={{ fontSize: "38px", margin: "0 0 20px", fontWeight: "900" }}>
              Make an Offer
            </h2>

            <p style={{ color: "rgba(255,255,255,0.72)", marginBottom: "28px", lineHeight: "1.8" }}>
              Submit your best offer for this vehicle and our sales team will
              contact you shortly.
            </p>

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gap: "16px" }}>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  style={inputStyle}
                />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={inputStyle}
                />

                <input
                  type="text"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  style={inputStyle}
                />

                <input
                  type="number"
                  placeholder="Your Offer Price"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  required
                  style={inputStyle}
                />

                <input
                  type="number"
                  placeholder="Down Payment (Optional)"
                  value={downPayment}
                  onChange={(e) => setDownPayment(e.target.value)}
                  style={inputStyle}
                />

                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={inputStyle}
                >
                  <option value="Cash">Cash</option>
                  <option value="Installment">Installment</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Lease">Lease</option>
                </select>

                <textarea
                  placeholder="Message / Notes"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows="5"
                  style={{ ...inputStyle, resize: "none" }}
                />

                <button type="submit" className="details-btn">
                  Submit Offer
                </button>

                <Link
                  to={`/details/${car.car_id}`}
                  className="details-btn"
                  style={{
                    background: "linear-gradient(to right,#222,#333,#222)",
                  }}
                >
                  Back to Details
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="buy-footer">
        © 2026 AutoFix. All rights reserved.
      </footer>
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