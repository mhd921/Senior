import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { resolveMediaUrl } from "../utils/mediaUrl";
import "./buy.css";

export default function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const API_BASE = "http://localhost:5000";

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    nationalId: "",
    address: "",
    city: "",
    country: "",
    zipCode: "",
    paymentMethod: "Credit Card",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    billingAddress: "",
    bankName: "",
    transferReference: "",
    notes: "",
    agreeTerms: false,
  });

  useEffect(() => {
    const fetchCar = async () => {
      if (!id) {
        setError("No car selected for checkout.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:5000/api/cars/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load car details.");
        }

        setCar(data);
      } catch (error) {
        console.error("Error fetching car:", error);
        setError(error.message || "Unable to load car details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [id]);

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const formatCardNumber = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);

    if (digits.length <= 2) {
      return digits;
    }

    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const validatePersonalInfo = () => {
    const requiredFields = [
      formData.firstName,
      formData.lastName,
      formData.email,
      formData.phone,
      formData.address,
      formData.city,
      formData.country,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      return "Please complete all personal information fields before continuing.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return "Please enter a valid email address.";
    }

    if (formData.phone.replace(/\D/g, "").length < 7) {
      return "Please enter a valid phone number.";
    }

    return "";
  };

  const validatePaymentInfo = () => {
    if (!formData.billingAddress.trim()) {
      return "Please enter the billing address for this purchase.";
    }

    if (formData.paymentMethod === "Credit Card" || formData.paymentMethod === "Debit Card") {
      if (!formData.cardName.trim() || !formData.cardNumber.trim() || !formData.expiry.trim() || !formData.cvv.trim()) {
        return "Please complete all card payment details.";
      }

      if (formData.cardNumber.replace(/\D/g, "").length < 16) {
        return "Card number must contain 16 digits.";
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.expiry)) {
        return "Expiry date must be in MM/YY format.";
      }

      if (formData.cvv.replace(/\D/g, "").length < 3) {
        return "CVV must contain at least 3 digits.";
      }
    }

    if (formData.paymentMethod === "Bank Transfer") {
      if (!formData.bankName.trim() || !formData.transferReference.trim()) {
        return "Please enter your bank name and transfer reference.";
      }
    }

    if (!formData.agreeTerms) {
      return "You must confirm the payment authorization before completing checkout.";
    }

    return "";
  };

  const handleContinueToPayment = () => {
    const validationError = validatePersonalInfo();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validatePaymentInfo();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    if (String(car?.availability_status || "available").toLowerCase() !== "available") {
      setFormError("This car is no longer available");
      return;
    }

    setFormError("");
    setIsProcessing(true);

    try {
      const storedUser = localStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      const customerId = parsedUser?.role === "customer" ? parsedUser.id : null;

      if (!customerId) {
        setFormError("Please login as a customer before completing checkout.");
        setIsProcessing(false);
        return;
      }

      const response = await fetch(`${API_BASE}/api/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_id: customerId,
          car_id: car.car_id,
          personal_info: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            national_id: formData.nationalId,
            address: formData.address,
            city: formData.city,
            country: formData.country,
            zip_code: formData.zipCode,
            notes: formData.notes,
          },
          payment_info: {
            payment_method: formData.paymentMethod,
            card_name: formData.cardName,
            card_last4:
              formData.cardNumber.replace(/\D/g, "").length >= 4
                ? formData.cardNumber.replace(/\D/g, "").slice(-4)
                : null,
            expiry: formData.expiry,
            bank_name: formData.bankName,
            transfer_reference: formData.transferReference,
            billing_address: formData.billingAddress,
            payment_status: "completed",
          },
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setFormError(result.message || "Unable to complete payment right now.");
        setIsProcessing(false);
        return;
      }

      setOrderComplete(true);
    } catch (error) {
      setFormError("Cannot reach checkout server. Please try again.");
    } finally {
      setIsProcessing(false);
    }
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

  if (!car || error) {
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
            {error || "Car Not Found"}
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

  const displayImage =
    Array.isArray(car.images) && car.images.length > 0
      ? resolveMediaUrl(car.images[0])
      : resolveMediaUrl(car.image) || "/images/cars/default-car.jpg";

  const formattedPrice = Number(car.price || 0).toLocaleString();

  return (
    <div className="buy-page">
      <header className="buy-navbar">
        <div className="buy-logo">
          <span className="logo-auto">AUTO</span>
          <span className="logo-fix">FIX</span>
        </div>

        <nav className="buy-nav-links">
          <Link to="/home">Home</Link>
          <Link to="/buy" className="active-link">
            Buy a Car
          </Link>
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
            gridTemplateColumns: "minmax(320px, 0.95fr) minmax(360px, 1.05fr)",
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
              src={displayImage}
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
                ${formattedPrice}
              </div>

              <div
                style={{
                  marginTop: "24px",
                  padding: "18px",
                  borderRadius: "20px",
                  background: "rgba(255, 102, 0, 0.08)",
                  border: "1px solid rgba(255, 102, 0, 0.22)",
                }}
              >
                <p style={{ margin: 0, color: "#fff", fontWeight: "700", fontSize: "16px" }}>
                  Secure checkout summary
                </p>
                <p style={{ margin: "8px 0 0", color: "rgba(255,255,255,0.7)", lineHeight: "1.7" }}>
                  Complete your personal details first, then submit your payment information to confirm this purchase.
                </p>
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
              {orderComplete ? "Payment completed" : "Checkout"}
            </h2>

            <p style={{ color: "rgba(255,255,255,0.72)", marginBottom: "28px", lineHeight: "1.8" }}>
              {orderComplete
                ? "Your order has been recorded successfully. A confirmation message will be sent to your email with the next steps."
                : "Enter your personal information first, then complete the payment section to finish the purchase process."}
            </p>

            {orderComplete ? (
              <div style={{ display: "grid", gap: "18px" }}>
                <div style={successPanelStyle}>
                  <h3 style={{ margin: "0 0 10px", fontSize: "24px" }}>
                    Thank you, {formData.firstName}.
                  </h3>
                  <p style={{ margin: 0, color: "rgba(255,255,255,0.78)", lineHeight: "1.8" }}>
                    Your payment for the {car.brand_name} {car.model} has been completed.
                    We will contact you at {formData.email} and {formData.phone} to finalize delivery and ownership paperwork.
                  </p>
                </div>

                <div style={summaryCardStyle}>
                  <div style={summaryRowStyle}>
                    <span>Customer</span>
                    <strong>
                      {formData.firstName} {formData.lastName}
                    </strong>
                  </div>
                  <div style={summaryRowStyle}>
                    <span>Payment Method</span>
                    <strong>{formData.paymentMethod}</strong>
                  </div>
                  <div style={summaryRowStyle}>
                    <span>Total Paid</span>
                    <strong>${formattedPrice}</strong>
                  </div>
                </div>

                <div style={{ display: "grid", gap: "14px", gridTemplateColumns: "1fr 1fr" }}>
                  <Link to="/my-purchases" className="details-btn">
                    View My Purchases
                  </Link>

                  <button
                    type="button"
                    onClick={() => navigate("/home")}
                    className="details-btn"
                    style={{ background: "linear-gradient(to right,#222,#333,#222)" }}
                  >
                    Return Home
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px",
                    marginBottom: "26px",
                  }}
                >
                  <div style={stepCardStyle(step === 1)}>
                    <span style={stepBadgeStyle(step >= 1)}>1</span>
                    <div>
                      <strong style={{ display: "block", marginBottom: "4px" }}>Personal info</strong>
                      <span style={{ color: "rgba(255,255,255,0.65)", fontSize: "14px" }}>
                        Contact and address details
                      </span>
                    </div>
                  </div>

                  <div style={stepCardStyle(step === 2)}>
                    <span style={stepBadgeStyle(step === 2)}>2</span>
                    <div>
                      <strong style={{ display: "block", marginBottom: "4px" }}>Payment info</strong>
                      <span style={{ color: "rgba(255,255,255,0.65)", fontSize: "14px" }}>
                        Payment and billing confirmation
                      </span>
                    </div>
                  </div>
                </div>

                {formError ? (
                  <div
                    style={{
                      marginBottom: "20px",
                      padding: "14px 16px",
                      borderRadius: "16px",
                      background: "rgba(255, 82, 82, 0.12)",
                      border: "1px solid rgba(255, 82, 82, 0.26)",
                      color: "#ffb3b3",
                    }}
                  >
                    {formError}
                  </div>
                ) : null}

                {step === 1 ? (
                  <div style={{ display: "grid", gap: "16px" }}>
                    <div style={sectionHeaderStyle}>
                      <h3 style={{ margin: 0, fontSize: "24px" }}>Personal information</h3>
                      <span style={{ color: "rgba(255,255,255,0.6)" }}>
                        This information is used for ownership documents and delivery updates.
                      </span>
                    </div>

                    <div style={twoColumnGridStyle}>
                      <input
                        type="text"
                        placeholder="First Name"
                        value={formData.firstName}
                        onChange={(e) => updateField("firstName", e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={(e) => updateField("lastName", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div style={twoColumnGridStyle}>
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={formData.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div style={twoColumnGridStyle}>
                      <input
                        type="text"
                        placeholder="National ID / Passport"
                        value={formData.nationalId}
                        onChange={(e) => updateField("nationalId", e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        placeholder="ZIP / Postal Code"
                        value={formData.zipCode}
                        onChange={(e) => updateField("zipCode", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Street Address"
                      value={formData.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      style={inputStyle}
                    />

                    <div style={twoColumnGridStyle}>
                      <input
                        type="text"
                        placeholder="City"
                        value={formData.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Country"
                        value={formData.country}
                        onChange={(e) => updateField("country", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <textarea
                      placeholder="Additional notes for delivery or registration"
                      value={formData.notes}
                      onChange={(e) => updateField("notes", e.target.value)}
                      rows="4"
                      style={{ ...inputStyle, resize: "vertical", minHeight: "110px" }}
                    />

                    <div style={actionRowStyle}>
                      <Link
                        to={`/details/${car.car_id}`}
                        className="details-btn"
                        style={{ background: "linear-gradient(to right,#222,#333,#222)" }}
                      >
                        Back to Details
                      </Link>

                      <button type="button" onClick={handleContinueToPayment} className="details-btn">
                        Continue to Payment
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "16px" }}>
                    <div style={sectionHeaderStyle}>
                      <h3 style={{ margin: 0, fontSize: "24px" }}>Payment information</h3>
                      <span style={{ color: "rgba(255,255,255,0.6)" }}>
                        Choose the payment method and confirm the billing details to complete checkout.
                      </span>
                    </div>

                    <select
                      value={formData.paymentMethod}
                      onChange={(e) => updateField("paymentMethod", e.target.value)}
                      style={inputStyle}
                    >
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash at Showroom">Cash at Showroom</option>
                    </select>

                    {(formData.paymentMethod === "Credit Card" || formData.paymentMethod === "Debit Card") && (
                      <>
                        <input
                          type="text"
                          placeholder="Name on Card"
                          value={formData.cardName}
                          onChange={(e) => updateField("cardName", e.target.value)}
                          style={inputStyle}
                        />

                        <input
                          type="text"
                          placeholder="Card Number"
                          value={formData.cardNumber}
                          onChange={(e) => updateField("cardNumber", formatCardNumber(e.target.value))}
                          style={inputStyle}
                        />

                        <div style={twoColumnGridStyle}>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            value={formData.expiry}
                            onChange={(e) => updateField("expiry", formatExpiry(e.target.value))}
                            style={inputStyle}
                          />
                          <input
                            type="password"
                            placeholder="CVV"
                            value={formData.cvv}
                            onChange={(e) => updateField("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
                            style={inputStyle}
                          />
                        </div>
                      </>
                    )}

                    {formData.paymentMethod === "Bank Transfer" && (
                      <div style={twoColumnGridStyle}>
                        <input
                          type="text"
                          placeholder="Bank Name"
                          value={formData.bankName}
                          onChange={(e) => updateField("bankName", e.target.value)}
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          placeholder="Transfer Reference"
                          value={formData.transferReference}
                          onChange={(e) => updateField("transferReference", e.target.value)}
                          style={inputStyle}
                        />
                      </div>
                    )}

                    <input
                      type="text"
                      placeholder="Billing Address"
                      value={formData.billingAddress}
                      onChange={(e) => updateField("billingAddress", e.target.value)}
                      style={inputStyle}
                    />

                    <div style={summaryCardStyle}>
                      <div style={summaryRowStyle}>
                        <span>Vehicle price</span>
                        <strong>${formattedPrice}</strong>
                      </div>
                      <div style={summaryRowStyle}>
                        <span>Processing fee</span>
                        <strong>$0</strong>
                      </div>
                      <div style={{ ...summaryRowStyle, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "14px" }}>
                        <span>Total</span>
                        <strong>${formattedPrice}</strong>
                      </div>
                    </div>

                    <label style={checkboxRowStyle}>
                      <input
                        type="checkbox"
                        checked={formData.agreeTerms}
                        onChange={(e) => updateField("agreeTerms", e.target.checked)}
                      />
                      <span>
                        I confirm that the above information is correct and I authorize AutoFix to process this payment.
                      </span>
                    </label>

                    <div style={actionRowStyle}>
                      <button
                        type="button"
                        onClick={() => {
                          setFormError("");
                          setStep(1);
                        }}
                        className="details-btn"
                        style={{ background: "linear-gradient(to right,#222,#333,#222)" }}
                      >
                        Back to Personal Info
                      </button>

                      <button type="submit" className="details-btn" disabled={isProcessing}>
                        {isProcessing ? "Processing Payment..." : "Complete Payment"}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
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

const twoColumnGridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "16px",
};

const actionRowStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "14px",
  marginTop: "8px",
};

const sectionHeaderStyle = {
  display: "grid",
  gap: "6px",
  marginBottom: "8px",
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

const checkboxRowStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: "12px",
  color: "rgba(255,255,255,0.75)",
  lineHeight: "1.7",
};

const successPanelStyle = {
  padding: "22px",
  borderRadius: "22px",
  background: "linear-gradient(135deg, rgba(22,120,52,0.45), rgba(10,34,20,0.85))",
  border: "1px solid rgba(88, 255, 154, 0.2)",
};

const stepCardStyle = (active) => ({
  display: "flex",
  alignItems: "center",
  gap: "14px",
  padding: "14px 16px",
  borderRadius: "18px",
  background: active ? "rgba(255,102,0,0.12)" : "rgba(255,255,255,0.04)",
  border: active ? "1px solid rgba(255,102,0,0.32)" : "1px solid rgba(255,255,255,0.08)",
});

const stepBadgeStyle = (active) => ({
  width: "32px",
  height: "32px",
  borderRadius: "999px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  background: active ? "#ff6600" : "rgba(255,255,255,0.12)",
  color: "#fff",
  fontWeight: "800",
});