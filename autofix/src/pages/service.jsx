import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  CarFront,
  ChevronRight,
  Clock3,
  Cog,
  Fan,
  Gauge,
  Info,
  Pencil,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import "./buy.css";

const API_BASE = "http://localhost:5000";

const SERVICE_OPTIONS = [
  {
    id: "oil_change",
    name: "Oil Change",
    price: 49,
    description: "Fresh oil and filter replacement for smoother performance.",
    Icon: Wrench,
  },
  {
    id: "brake_service",
    name: "Brake Service",
    price: 89,
    description: "Brake pads inspection and brake system safety check.",
    Icon: ShieldCheck,
  },
  {
    id: "battery_check",
    name: "Battery Check",
    price: 39,
    description: "Battery health and charging-system check.",
    Icon: Zap,
  },
  {
    id: "engine_diagnostics",
    name: "Engine Diagnostics",
    price: 99,
    description: "Scan and diagnosis for warning lights and performance issues.",
    Icon: Gauge,
  },
  {
    id: "tire_rotation",
    name: "Tire Rotation",
    price: 45,
    description: "Balanced rotation to improve tire lifespan and handling.",
    Icon: CarFront,
  },
  {
    id: "full_inspection",
    name: "Full Inspection",
    price: 129,
    description: "Complete multi-point safety and performance inspection.",
    Icon: Shield,
  },
  {
    id: "ac_service",
    name: "AC Service",
    price: 75,
    description: "Cooling efficiency check and AC system servicing.",
    Icon: Fan,
  },
  {
    id: "transmission_check",
    name: "Transmission Check",
    price: 119,
    description: "Transmission behavior, fluid level, and shift diagnostics.",
    Icon: Cog,
  },
  

];

const BENEFITS = [
  {
    title: "Expert Technicians",
    description: "Our certified experts ensure the best service for your car.",
    Icon: Shield,
  },
  {
    title: "Quality Service",
    description: "We use high-quality parts and tools for every service.",
    Icon: Cog,
  },
  {
    title: "Customer Satisfaction",
    description: "Your satisfaction is our priority. We care about your ride.",
    Icon: ShieldCheck,
  },
   
];

function resolveUserFromStorage() {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    return null;
  }
}

function formatCurrency(value) {
  return `$${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

function getCarLabel(car) {
  return `${car.brand_name || ""} ${car.model || "Car"}`.trim();
}

function getCarMeta(car) {
  const details = [];

  if (car?.year) {
    details.push(String(car.year));
  }

  if (car?.color_name) {
    details.push(car.color_name);
  }

  return details.join(" • ") || "Vehicle";
}

function getExternalCarLabel(brand, model, year) {
  const text = `${String(brand || "").trim()} ${String(model || "").trim()}`.trim();

  if (text && year) {
    return `${text} ${year}`;
  }

  return text || "External Vehicle";
}

export default function ServicePage() {
  const user = useMemo(() => resolveUserFromStorage(), []);
  const role = String(user?.role || "").toLowerCase();
  const customerId = user?.id ?? user?.customer_id ?? null;

  const [cars, setCars] = useState([]);
  const [vehicleType, setVehicleType] = useState("autofix");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [externalBrand, setExternalBrand] = useState("");
  const [externalModel, setExternalModel] = useState("");
  const [externalYear, setExternalYear] = useState("");
  const [externalColor, setExternalColor] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [externalCarImage, setExternalCarImage] = useState(null);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ── Past bookings ──────────────────────────────────────────────────────────
  const [myBookings, setMyBookings]         = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [editBooking, setEditBooking]       = useState(null); // booking being edited
  const [editForm, setEditForm]             = useState({ service_type: "", booking_date: "", booking_time: "", notes: "" });
  const [editSaving, setEditSaving]         = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const selectedCar = useMemo(
    () => cars.find((car) => String(car.car_id) === String(selectedCarId)) || null,
    [cars, selectedCarId]
  );

  const selectedService = useMemo(
    () => SERVICE_OPTIONS.find((service) => service.id === selectedServiceId) || null,
    [selectedServiceId]
  );

  const missingRequirements = useMemo(() => {
    const items = [];

    if (!selectedServiceId) {
      items.push("service type");
    }

    if (vehicleType === "autofix") {
      if (!selectedCarId) {
        items.push("AutoFix car");
      }
    } else {
      if (!String(externalBrand || "").trim()) {
        items.push("external brand");
      }

      if (!String(externalModel || "").trim()) {
        items.push("external model");
      }

      if (!String(externalYear || "").trim()) {
        items.push("external year");
      }

      if (!String(externalColor || "").trim()) {
        items.push("external color");
      }

      if (!String(plateNumber || "").trim()) {
        items.push("plate number");
      }

      if (!externalCarImage) {
        items.push("car image");
      }
    }

    if (!bookingDate) {
      items.push("booking date");
    }

    if (!bookingTime) {
      items.push("booking time");
    }

    return items;
  }, [
    selectedServiceId,
    vehicleType,
    selectedCarId,
    externalBrand,
    externalModel,
    externalYear,
    externalColor,
    plateNumber,
    externalCarImage,
    bookingDate,
    bookingTime,
  ]);

  const fetchCustomerCars = async () => {
    try {
      setError("");

      const response = await fetch(`${API_BASE}/api/cars`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Unable to load cars.");
      }

      const allCars = Array.isArray(data) ? data : [];
      setCars(allCars);

      if (allCars.length > 0) {
        setSelectedCarId(String(allCars[0].car_id));
      }
    } catch (fetchError) {
      console.error(fetchError);
      setError(fetchError.message || "Unable to load cars.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerCars();
  }, []);

  const fetchMyBookings = async () => {
    if (!customerId) return;
    setBookingsLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/api/customers/${customerId}/service-bookings`);
      const data = await res.json();
      if (data?.success) setMyBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (e) {
      console.error("fetchMyBookings:", e);
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, [customerId]);

  const openEditBooking = (bk) => {
    setEditBooking(bk);
    setEditForm({
      service_type: bk.service_type || "",
      booking_date: bk.booking_date ? String(bk.booking_date).slice(0, 10) : "",
      booking_time: bk.booking_time ? String(bk.booking_time).slice(0, 5) : "",
      notes: bk.notes || "",
    });
  };

  const saveEditBooking = async () => {
    if (!editBooking) return;
    setEditSaving(true);
    try {
      const res  = await fetch(`${API_BASE}/api/service-bookings/${editBooking.booking_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Failed to update.");
      setMyBookings(prev => prev.map(b =>
        b.booking_id === editBooking.booking_id ? { ...b, ...editForm } : b
      ));
      setEditBooking(null);
    } catch (e) {
      alert(e.message);
    } finally {
      setEditSaving(false);
    }
  };

  const deleteBooking = async (id) => {
    try {
      const res  = await fetch(`${API_BASE}/api/service-bookings/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Failed to delete.");
      setMyBookings(prev => prev.filter(b => b.booking_id !== id));
      setDeleteConfirmId(null);
    } catch (e) {
      alert(e.message);
    }
  };

  const handleVehicleTypeChange = (nextType) => {
    setVehicleType(nextType);

    if (nextType === "external") {
      setSelectedCarId("");
      return;
    }

    if (cars.length > 0) {
      setSelectedCarId(String(cars[0].car_id));
    }
  };

  const handleSubmitServiceBooking = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (missingRequirements.length > 0) {
      setError(`Please complete: ${missingRequirements.join(", ")}.`);
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("customer_id", String(customerId));
      formData.append("vehicle_type", vehicleType);
      formData.append("service_type", String(selectedService?.name || ""));
      formData.append("booking_date", bookingDate);
      formData.append("booking_time", bookingTime);
      formData.append("notes", String(notes || "").trim());

      if (vehicleType === "autofix") {
        formData.append("car_id", String(selectedCarId));
      } else {
        formData.append("car_id", "");
        formData.append("external_brand", String(externalBrand).trim());
        formData.append("external_model", String(externalModel).trim());
        formData.append("external_year", String(externalYear).trim());
        formData.append("external_color", String(externalColor).trim());
        formData.append("plate_number", String(plateNumber).trim());

        if (externalCarImage) {
          formData.append("car_image", externalCarImage);
        }
      }

      const response = await fetch(`${API_BASE}/api/service-booking`, {
        method: "POST",
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to submit service booking.");
      }

      const createdBookingId = result?.booking_id;
      const bookingIdText = createdBookingId ? ` Booking ID: ${createdBookingId}.` : "";
      setSuccessMessage(`Service booking submitted successfully.${bookingIdText}`);
      fetchMyBookings();

      setBookingDate("");
      setBookingTime("");
      setNotes("");
      setSelectedServiceId("");
      setExternalBrand("");
      setExternalModel("");
      setExternalYear("");
      setExternalColor("");
      setPlateNumber("");
      setExternalCarImage(null);
    } catch (submitError) {
      console.error(submitError);
      setError(submitError.message || "Unable to submit service booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="buy-page" style={{ paddingTop: "90px" }}>
      <header className="buy-navbar">
        <div className="buy-logo">
          <span className="logo-auto">AUTO</span>
          <span className="logo-fix">FIX</span>
        </div>

        <nav className="buy-nav-links">
          <Link to="/home">Home</Link>
          <Link to="/rent">Rent a Car</Link>
          <Link to="/buy">Buy a Car</Link>
          <Link to="/service" className="active-link">
            Car Service
          </Link>
          <Link to="/insurance">Insurance</Link>
        </nav>
      </header>

      <section style={{ width: "100%", margin: "0", padding: "24px 20px 60px" }}>
        <style>
          {`
            .service-shell {
              display: grid;
              gap: 16px;
            }

            .service-hero-card {
              position: relative;
              overflow: hidden;
              border-radius: 18px;
              border: 1px solid rgba(255, 70, 70, 0.14);
              min-height: 255px;
              background:
                linear-gradient(106deg, rgba(3, 6, 12, 0.95) 8%, rgba(7, 10, 18, 0.78) 45%, rgba(80, 0, 0, 0.15) 72%),
                url("/images/home/hero-car.jpg") center/cover no-repeat;
            }

            .service-hero-overlay {
              position: absolute;
              inset: 0;
              background: linear-gradient(180deg, rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.58));
            }

            .service-hero-content {
              position: relative;
              z-index: 2;
              height: 100%;
              display: grid;
              align-content: space-between;
              gap: 20px;
              padding: 30px;
            }

            .service-steps {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 12px;
              max-width: 560px;
            }

            .service-step {
              display: grid;
              gap: 8px;
            }

            .service-step-head {
              display: flex;
              align-items: center;
              gap: 8px;
            }

            .service-step-dot {
              width: 34px;
              height: 34px;
              border-radius: 999px;
              display: flex;
              align-items: center;
              justify-content: center;
              border: 1px solid rgba(255, 255, 255, 0.18);
              background: rgba(255, 255, 255, 0.08);
              color: #fff;
              font-weight: 800;
              flex-shrink: 0;
            }

            .service-step-dot.active {
              background: linear-gradient(135deg, #bf0018, #ff3b3b);
              border-color: rgba(255, 92, 92, 0.72);
              box-shadow: 0 0 20px rgba(255, 56, 56, 0.35);
            }

            .service-step-line {
              flex: 1;
              height: 1px;
              background: rgba(255, 255, 255, 0.24);
            }

            .service-layout {
              display: grid;
              grid-template-columns: minmax(0, 1.65fr) minmax(320px, 0.85fr);
              gap: 14px;
              align-items: start;
            }

            .service-card,
            .service-summary-card {
              border-radius: 14px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: linear-gradient(180deg, rgba(13, 16, 24, 0.95), rgba(9, 12, 18, 0.95));
              box-shadow: 0 12px 30px rgba(0, 0, 0, 0.26);
            }

            .service-card {
              padding: 20px;
            }

            .service-grid {
              display: grid;
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 12px;
              margin-top: 16px;
            }

            .service-item {
              border-radius: 12px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: linear-gradient(180deg, rgba(19, 22, 31, 0.94), rgba(12, 14, 21, 0.94));
              padding: 14px;
              color: #fff;
              text-align: left;
              cursor: pointer;
              transition: 0.2s ease;
            }

            .service-item:hover {
              border-color: rgba(255, 84, 84, 0.35);
            }

            .service-item.selected {
              border-color: rgba(255, 84, 84, 0.68);
              box-shadow: 0 0 0 1px rgba(255, 84, 84, 0.22), 0 0 26px rgba(255, 56, 56, 0.18);
            }

            .service-form-grid {
              margin-top: 18px;
              display: grid;
              gap: 14px;
            }

            .service-subtitle {
              margin: 0;
              font-size: 34px;
              font-weight: 800;
            }

            .service-row {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 12px;
            }

            .service-input,
            .service-select,
            .service-textarea {
              width: 100%;
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 10px;
              background: #141414;
              color: #fff;
              padding: 13px 14px;
              outline: none;
              font-size: 15px;
              appearance: auto;
            }

            .service-select option {
              background: #1a1a1a;
              color: #fff;
            }

            .vehicle-type-toggle {
              display: flex;
              gap: 10px;
            }

            .vehicle-type-btn {
              flex: 1;
              padding: 13px 14px;
              border-radius: 10px;
              border: 1px solid rgba(255, 255, 255, 0.12);
              background: #141414;
              color: rgba(255,255,255,0.55);
              font-size: 15px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.18s;
            }

            .vehicle-type-btn:hover {
              border-color: rgba(255, 84, 84, 0.4);
              color: #fff;
            }

            .vehicle-type-btn.active {
              border-color: #e53935;
              background: rgba(229, 57, 53, 0.12);
              color: #fff;
            }

            .service-textarea {
              min-height: 100px;
              resize: vertical;
            }

            .service-input:focus,
            .service-select:focus,
            .service-textarea:focus {
              border-color: rgba(255, 84, 84, 0.5);
              box-shadow: 0 0 0 2px rgba(255, 38, 38, 0.13);
            }

            .service-summary-card {
              padding: 18px;
              position: sticky;
              top: 104px;
            }

            .service-summary-row {
              display: flex;
              justify-content: space-between;
              gap: 12px;
              color: rgba(255, 255, 255, 0.8);
              padding: 8px 0;
            }

            .service-summary-row strong {
              color: #fff;
            }

            .service-summary-note {
              margin-top: 12px;
              border-radius: 10px;
              border: 1px solid rgba(255, 255, 255, 0.1);
              background: rgba(255, 255, 255, 0.02);
              color: rgba(255, 255, 255, 0.72);
              display: flex;
              align-items: flex-start;
              gap: 9px;
              font-size: 14px;
              line-height: 1.5;
              padding: 11px;
            }

            .service-submit-button {
              width: 100%;
              border: none;
              border-radius: 10px;
              margin-top: 14px;
              padding: 14px 16px;
              font-size: 20px;
              font-weight: 800;
              color: #fff;
              background: linear-gradient(90deg, #9b0000, #ff2c2c, #a50000);
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 10px;
              cursor: pointer;
            }

            .service-submit-button:disabled {
              opacity: 0.55;
              cursor: not-allowed;
            }

            .service-benefits {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 12px;
            }

            .service-benefit-card {
              border-radius: 12px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: linear-gradient(180deg, rgba(13, 16, 24, 0.95), rgba(9, 12, 18, 0.95));
              padding: 14px;
              display: flex;
              gap: 11px;
              align-items: flex-start;
            }

            @media (max-width: 1200px) {
              .service-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr));
              }
            }

            @media (max-width: 1050px) {
              .service-layout,
              .service-benefits {
                grid-template-columns: 1fr;
              }

              .service-summary-card {
                position: static;
              }
            }

            @media (max-width: 760px) {
              .service-hero-content,
              .service-card,
              .service-summary-card {
                padding: 16px;
              }

              .service-steps,
              .service-grid,
              .service-row {
                grid-template-columns: 1fr;
              }

              .service-subtitle {
                font-size: 26px;
              }
            }
          `}
        </style>

        {loading ? (
          <p style={{ textAlign: "center", fontSize: "22px" }}>Loading service booking page...</p>
        ) : error ? (
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <p style={{ color: "#ff8e8e", fontSize: "18px" }}>{error}</p>
          </div>
        ) : null}

        {!loading && successMessage ? (
          <div
            style={{
              marginBottom: "16px",
              padding: "14px 16px",
              borderRadius: "12px",
              background: "rgba(85,214,141,0.12)",
              border: "1px solid rgba(85,214,141,0.28)",
              color: "#d8ffe6",
            }}
          >
            {successMessage}
          </div>
        ) : null}

        {!loading ? (
          <div className="service-shell">
            <div className="service-hero-card">
              <div className="service-hero-overlay"></div>
              <div className="service-hero-content">
                <div>
                  <div style={{ fontSize: "58px", lineHeight: 1.1, fontWeight: 900 }}>
                    Car Service <span style={{ color: "#ff3535" }}>Booking</span>
                  </div>
                  <p style={{ margin: "10px 0 0", color: "rgba(255,255,255,0.8)", fontSize: "18px", lineHeight: 1.55 }}>
                    Book a service for your car easily and keep your ride in perfect condition.
                  </p>
                </div>

                <div className="service-steps">
                  {[
                    { id: 1, title: "Select Service", active: true },
                    { id: 2, title: "Choose Date & Time", active: false },
                    { id: 3, title: "Confirm Booking", active: false },
                  ].map((step, index) => (
                    <div className="service-step" key={step.id}>
                      <div className="service-step-head">
                        <div className={`service-step-dot ${step.active ? "active" : ""}`}>{step.id}</div>
                        {index < 2 ? <div className="service-step-line"></div> : null}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.9)", fontSize: "15px" }}>{step.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitServiceBooking} className="service-layout">
              <div className="service-card">
                <h2 className="service-subtitle">1. Select Service</h2>

                <div className="service-grid">
                  {SERVICE_OPTIONS.map((service) => {
                    const isSelected = selectedServiceId === service.id;
                    const Icon = service.Icon;

                    return (
                      <button
                        key={service.id}
                        type="button"
                        className={`service-item ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedServiceId(service.id)}
                      >
                        <div style={{ width: "46px", height: "46px", borderRadius: "12px", border: "1px solid rgba(255,80,80,0.24)", background: "rgba(255,80,80,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Icon size={22} color="#ff5252" />
                        </div>
                        <div style={{ marginTop: "10px", fontSize: "20px", fontWeight: 700 }}>{service.name}</div>
                        <div style={{ marginTop: "4px", color: "rgba(255,255,255,0.68)", fontSize: "13px", lineHeight: 1.5 }}>{service.description}</div>
                        <div style={{ marginTop: "8px", color: "#ff4141", fontSize: "34px", fontWeight: 900 }}>{formatCurrency(service.price)}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="service-form-grid">
                  <h2 className="service-subtitle">2. Select Your Car</h2>

                  <div style={{ display: "grid", gap: "8px", marginBottom: "4px" }}>
                    <span style={{ color: "#ddd", fontWeight: 700 }}>Vehicle Type</span>
                    <div className="vehicle-type-toggle">
                      <button
                        type="button"
                        className={`vehicle-type-btn${vehicleType === "autofix" ? " active" : ""}`}
                        onClick={() => handleVehicleTypeChange("autofix")}
                      >
                        AutoFix Car
                      </button>
                      <button
                        type="button"
                        className={`vehicle-type-btn${vehicleType === "external" ? " active" : ""}`}
                        onClick={() => handleVehicleTypeChange("external")}
                      >
                        External Car
                      </button>
                    </div>
                  </div>

                  {vehicleType === "autofix" ? (
                    <label style={{ display: "grid", gap: "8px" }}>
                      <span style={{ color: "#ddd", fontWeight: 700 }}>Customer Vehicle</span>
                      <div style={{ position: "relative" }}>
                        <CarFront size={17} color="#9ea4b3" style={{ position: "absolute", top: "50%", left: "12px", transform: "translateY(-50%)" }} />
                        <select className="service-select" value={selectedCarId} onChange={(event) => setSelectedCarId(event.target.value)} style={{ paddingLeft: "38px" }}>
                          <option value="">{cars.length > 0 ? "Choose your car" : "No AutoFix car found"}</option>
                          {cars.map((car) => (
                            <option key={car.car_id} value={String(car.car_id)}>
                              {getCarLabel(car)} ({getCarMeta(car)})
                            </option>
                          ))}
                        </select>
                      </div>
                      {cars.length === 0 ? (
                        <span style={{ color: "rgba(255,255,255,0.65)", fontSize: "13px" }}>
                          No AutoFix car is linked to your account. Select External Car to continue.
                        </span>
                      ) : null}
                    </label>
                  ) : (
                    <div style={{ display: "grid", gap: "12px" }}>
                      <div className="service-row">
                        <label style={{ display: "grid", gap: "8px" }}>
                          <span style={{ color: "#ddd", fontWeight: 700 }}>External Brand</span>
                          <input
                            className="service-input"
                            value={externalBrand}
                            onChange={(event) => setExternalBrand(event.target.value)}
                            placeholder="e.g. Toyota"
                          />
                        </label>

                        <label style={{ display: "grid", gap: "8px" }}>
                          <span style={{ color: "#ddd", fontWeight: 700 }}>External Model</span>
                          <input
                            className="service-input"
                            value={externalModel}
                            onChange={(event) => setExternalModel(event.target.value)}
                            placeholder="e.g. Camry"
                          />
                        </label>
                      </div>

                      <div className="service-row">
                        <label style={{ display: "grid", gap: "8px" }}>
                          <span style={{ color: "#ddd", fontWeight: 700 }}>External Year</span>
                          <input
                            className="service-input"
                            type="number"
                            min="1950"
                            max="2100"
                            value={externalYear}
                            onChange={(event) => setExternalYear(event.target.value)}
                            placeholder="e.g. 2020"
                          />
                        </label>

                        <label style={{ display: "grid", gap: "8px" }}>
                          <span style={{ color: "#ddd", fontWeight: 700 }}>External Color</span>
                          <input
                            className="service-input"
                            value={externalColor}
                            onChange={(event) => setExternalColor(event.target.value)}
                            placeholder="e.g. Black"
                          />
                        </label>
                      </div>

                      <div className="service-row">
                        <label style={{ display: "grid", gap: "8px" }}>
                          <span style={{ color: "#ddd", fontWeight: 700 }}>Plate Number</span>
                          <input
                            className="service-input"
                            value={plateNumber}
                            onChange={(event) => setPlateNumber(event.target.value)}
                            placeholder="e.g. ABC-123"
                          />
                        </label>

                        <label style={{ display: "grid", gap: "8px" }}>
                          <span style={{ color: "#ddd", fontWeight: 700 }}>Car Image</span>
                          <div style={{ position: "relative" }}>
                            <Upload size={17} color="#9ea4b3" style={{ position: "absolute", top: "50%", left: "12px", transform: "translateY(-50%)" }} />
                            <input
                              className="service-input"
                              style={{ paddingLeft: "38px", paddingTop: "10px", paddingBottom: "10px" }}
                              type="file"
                              accept="image/*"
                              onChange={(event) => setExternalCarImage(event.target.files?.[0] || null)}
                            />
                          </div>
                          {externalCarImage ? (
                            <span style={{ color: "rgba(255,255,255,0.68)", fontSize: "13px" }}>{externalCarImage.name}</span>
                          ) : null}
                        </label>
                      </div>
                    </div>
                  )}

                  <h2 className="service-subtitle">3. Choose Date & Time</h2>

                  <div className="service-row">
                    <label style={{ display: "grid", gap: "8px" }}>
                      <span style={{ color: "#ddd", fontWeight: 700 }}>Date</span>
                      <div style={{ position: "relative" }}>
                        <CalendarDays size={17} color="#9ea4b3" style={{ position: "absolute", top: "50%", left: "12px", transform: "translateY(-50%)" }} />
                        <input className="service-input" style={{ paddingLeft: "38px" }} type="date" value={bookingDate} min={new Date().toISOString().split("T")[0]} onChange={(event) => setBookingDate(event.target.value)} />
                      </div>
                    </label>

                    <label style={{ display: "grid", gap: "8px" }}>
                      <span style={{ color: "#ddd", fontWeight: 700 }}>Time</span>
                      <div style={{ position: "relative" }}>
                        <Clock3 size={17} color="#9ea4b3" style={{ position: "absolute", top: "50%", left: "12px", transform: "translateY(-50%)" }} />
                        <input className="service-input" style={{ paddingLeft: "38px" }} type="time" value={bookingTime} onChange={(event) => setBookingTime(event.target.value)} />
                      </div>
                    </label>
                  </div>

                  <h2 className="service-subtitle">
                    4. Additional Notes <span style={{ color: "rgba(255,255,255,0.68)", fontSize: "22px" }}>(Optional)</span>
                  </h2>

                  <label style={{ display: "grid", gap: "8px" }}>
                    <textarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value.slice(0, 300))}
                      className="service-textarea"
                      maxLength={300}
                      placeholder="Describe any issues or requests..."
                    />
                    <span style={{ textAlign: "right", color: "rgba(255,255,255,0.52)", fontSize: "13px" }}>{notes.length}/300</span>
                  </label>
                </div>
              </div>

              <aside className="service-summary-card">
                <h3 style={{ margin: 0, fontSize: "34px" }}>Service Summary</h3>

                <div style={{ marginTop: "10px", borderTop: "1px solid rgba(255,255,255,0.09)", borderBottom: "1px solid rgba(255,255,255,0.09)", padding: "8px 0" }}>
                  <div className="service-summary-row">
                    <span>Service</span>
                    <strong>{selectedService?.name || "Not selected"}</strong>
                  </div>
                  <div className="service-summary-row">
                    <span>Car</span>
                    <strong>
                      {vehicleType === "autofix"
                        ? selectedCar
                          ? getCarLabel(selectedCar)
                          : "Not selected"
                        : getExternalCarLabel(externalBrand, externalModel, externalYear)}
                    </strong>
                  </div>
                  <div className="service-summary-row">
                    <span>Date</span>
                    <strong>{bookingDate || "Not selected"}</strong>
                  </div>
                  <div className="service-summary-row">
                    <span>Time</span>
                    <strong>{bookingTime || "Not selected"}</strong>
                  </div>
                </div>

                <div className="service-summary-row" style={{ marginTop: "12px" }}>
                  <span style={{ fontSize: "18px" }}>Estimated Price</span>
                  <strong style={{ color: "#ff5050", fontSize: "42px" }}>{formatCurrency(selectedService?.price || 0)}</strong>
                </div>

                <div className="service-summary-note">
                  <Info size={18} color="#cfd3de" style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span>You will be able to track your service status in your account.</span>
                </div>

                <button type="submit" className="service-submit-button" disabled={submitting || loading}>
                  {submitting ? "Scheduling..." : "Confirm Booking"}
                  <ChevronRight size={19} />
                </button>

                {missingRequirements.length > 0 ? (
                  <div style={{ marginTop: "8px", color: "#ff9f9f", fontSize: "14px" }}>
                    Complete before submit: {missingRequirements.join(", ")}.
                  </div>
                ) : null}
              </aside>
            </form>

            <div className="service-benefits">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.Icon;

                return (
                  <div className="service-benefit-card" key={benefit.title}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.02)", flexShrink: 0 }}>
                      <Icon size={22} color="#ff4040" />
                    </div>
                    <div>
                      <div style={{ fontSize: "27px", fontWeight: 700 }}>{benefit.title}</div>
                      <div style={{ marginTop: "5px", color: "rgba(255,255,255,0.72)", lineHeight: 1.55 }}>{benefit.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ══ MY SERVICE REQUESTS ══ */}
            {customerId && (
              <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "linear-gradient(180deg,rgba(13,16,24,0.95),rgba(9,12,18,0.95))", padding: "24px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>My Service Requests</h2>
                  <button onClick={fetchMyBookings} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, color: "#fff", padding: "7px 16px", cursor: "pointer", fontSize: 14 }}>
                    Refresh
                  </button>
                </div>

                {bookingsLoading ? (
                  <p style={{ color: "rgba(255,255,255,0.5)", textAlign: "center" }}>Loading...</p>
                ) : myBookings.length === 0 ? (
                  <p style={{ color: "rgba(255,255,255,0.4)", textAlign: "center", padding: "30px 0" }}>No service requests found.</p>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {myBookings.map(bk => {
                      const isPending = bk.booking_status === "pending";
                      const statusColor = { pending: "#facc15", accepted: "#60a5fa", rejected: "#f87171", completed: "#4ade80" }[bk.booking_status] || "#9ca3af";
                      const carLabel = bk.vehicle_type === "external"
                        ? `${bk.external_brand || ""} ${bk.external_model || ""} ${bk.external_year || ""}`.trim()
                        : `${bk.brand_name || ""} ${bk.model || ""}`.trim() || "AutoFix Car";

                      return (
                        <div key={bk.booking_id} style={{ borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                          {/* Staff notification banner */}
                          {bk.customer_notification && (
                            <div style={{
                              display: "flex", alignItems: "flex-start", gap: 10,
                              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.28)",
                              borderRadius: 9, padding: "10px 14px",
                            }}>
                              <Bell size={15} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 11, fontWeight: 700, color: "#ef4444", marginBottom: 2, letterSpacing: "0.06em" }}>NOTE FROM STAFF</div>
                                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>{bk.customer_notification}</div>
                                {bk.customer_notified_at && (
                                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 4 }}>
                                    {new Date(bk.customer_notified_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                          {/* Main row */}
                          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                          {/* ID + status */}
                          <div style={{ minWidth: 60 }}>
                            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>#{bk.booking_id}</div>
                            <div style={{ marginTop: 4, fontSize: 12, fontWeight: 700, color: statusColor, background: `${statusColor}18`, border: `1px solid ${statusColor}44`, borderRadius: 6, padding: "2px 8px", display: "inline-block", textTransform: "capitalize" }}>
                              {bk.booking_status}
                            </div>
                          </div>

                          {/* service + car */}
                          <div style={{ flex: 1, minWidth: 160 }}>
                            <div style={{ fontWeight: 700, fontSize: 16 }}>{bk.service_type || "Service"}</div>
                            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 3 }}>{carLabel}</div>
                          </div>

                          {/* date + time */}
                          <div style={{ textAlign: "right", minWidth: 110 }}>
                            <div style={{ fontSize: 14, color: "rgba(255,255,255,0.8)" }}>{bk.booking_date ? String(bk.booking_date).slice(0, 10) : "—"}</div>
                            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>{bk.booking_time ? String(bk.booking_time).slice(0, 5) : ""}</div>
                          </div>

                          {/* actions (pending only) */}
                          {isPending && (
                            <div style={{ display: "flex", gap: 8 }}>
                              <button onClick={() => openEditBooking(bk)} style={{ background: "rgba(96,165,250,0.12)", border: "1px solid rgba(96,165,250,0.35)", borderRadius: 8, color: "#93c5fd", padding: "7px 13px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
                                <Pencil size={14} /> Edit
                              </button>
                              {deleteConfirmId === bk.booking_id ? (
                                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                  <span style={{ fontSize: 12, color: "#fca5a5" }}>Sure?</span>
                                  <button onClick={() => deleteBooking(bk.booking_id)} style={{ background: "rgba(239,68,68,0.18)", border: "1px solid rgba(239,68,68,0.5)", borderRadius: 8, color: "#fca5a5", padding: "7px 12px", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Yes</button>
                                  <button onClick={() => setDeleteConfirmId(null)} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, color: "#fff", padding: "7px 12px", cursor: "pointer", fontSize: 13 }}>No</button>
                                </div>
                              ) : (
                                <button onClick={() => setDeleteConfirmId(bk.booking_id)} style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, color: "#f87171", padding: "7px 13px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
                                  <Trash2 size={14} /> Delete
                                </button>
                              )}
                            </div>
                          )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}

        {/* ══ EDIT BOOKING MODAL ══ */}
        {editBooking && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <div style={{ background: "#141414", borderRadius: 16, border: "1px solid rgba(255,255,255,0.1)", padding: 28, width: "100%", maxWidth: 480, position: "relative" }}>
              <button onClick={() => setEditBooking(null)} style={{ position: "absolute", top: 14, right: 14, background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)" }}>
                <X size={20} />
              </button>
              <h3 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 800 }}>Edit Booking #{editBooking.booking_id}</h3>

              <div style={{ display: "grid", gap: 14 }}>
                <label style={{ display: "grid", gap: 6 }}>
                  <span style={{ color: "#ddd", fontWeight: 700, fontSize: 14 }}>Service Type</span>
                  <select className="service-select" value={editForm.service_type} onChange={e => setEditForm(p => ({ ...p, service_type: e.target.value }))}>
                    <option value="">— Select —</option>
                    {SERVICE_OPTIONS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </label>

                <div className="service-row">
                  <label style={{ display: "grid", gap: 6 }}>
                    <span style={{ color: "#ddd", fontWeight: 700, fontSize: 14 }}>Date</span>
                    <input className="service-input" type="date" value={editForm.booking_date} min={new Date().toISOString().slice(0,10)} onChange={e => setEditForm(p => ({ ...p, booking_date: e.target.value }))} />
                  </label>
                  <label style={{ display: "grid", gap: 6 }}>
                    <span style={{ color: "#ddd", fontWeight: 700, fontSize: 14 }}>Time</span>
                    <input className="service-input" type="time" value={editForm.booking_time} onChange={e => setEditForm(p => ({ ...p, booking_time: e.target.value }))} />
                  </label>
                </div>

                <label style={{ display: "grid", gap: 6 }}>
                  <span style={{ color: "#ddd", fontWeight: 700, fontSize: 14 }}>Notes</span>
                  <textarea className="service-textarea" value={editForm.notes} onChange={e => setEditForm(p => ({ ...p, notes: e.target.value }))} placeholder="Additional notes..." style={{ minHeight: 80 }} />
                </label>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button onClick={() => setEditBooking(null)} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: "#fff", cursor: "pointer", fontWeight: 600 }}>
                  Cancel
                </button>
                <button onClick={saveEditBooking} disabled={editSaving} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "none", background: "linear-gradient(90deg,#9b0000,#ff2c2c)", color: "#fff", cursor: editSaving ? "not-allowed" : "pointer", fontWeight: 700, opacity: editSaving ? 0.6 : 1 }}>
                  {editSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
