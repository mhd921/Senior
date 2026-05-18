import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Cog,
  FileText,
  Fuel,
  Gauge,
  ShieldCheck,
  Upload,
  Users,
  XCircle,
} from "lucide-react";
import "./buy.css";

const API_BASE = "http://localhost:5000";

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

function statusColor(status) {
  const normalized = String(status || "pending").toLowerCase();

  if (normalized === "approved") {
    return "#55d68d";
  }

  if (normalized === "rejected") {
    return "#ff8e8e";
  }

  return "#ffd166";
}

function statusBackground(status) {
  const normalized = String(status || "pending").toLowerCase();

  if (normalized === "approved") {
    return "rgba(85,214,141,0.18)";
  }

  if (normalized === "rejected") {
    return "rgba(255,142,142,0.18)";
  }

  return "rgba(255,209,102,0.2)";
}

function customerStatusMessage(status) {
  const normalized = String(status || "pending").toLowerCase();

  if (normalized === "approved") {
    return "Your insurance request has been approved. Your rental booking is now confirmed.";
  }

  if (normalized === "rejected") {
    return "Your insurance request was rejected. The rental booking has been cancelled and the vehicle is available again.";
  }

  return "Your insurance request is pending admin review.";
}

function formatCurrency(value) {
  return `$${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildCarDisplayName(brandName, modelName) {
  const brand = String(brandName || "").trim();
  const model = String(modelName || "").trim();

  if (!brand) return model || "Rental Vehicle";
  if (!model) return brand;

  if (model.toLowerCase().startsWith(brand.toLowerCase())) {
    return model;
  }

  return `${brand} ${model}`.trim();
}

function getRentalDays(rental) {
  if (!rental?.start_date || !rental?.end_date) {
    return 0;
  }

  const start = new Date(rental.start_date);
  const end = new Date(rental.end_date);
  const diffMs = end.getTime() - start.getTime();

  if (Number.isNaN(diffMs) || diffMs < 0) {
    return 0;
  }

  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1);
}

export default function InsurancePage() {
  const [searchParams] = useSearchParams();
  const user = useMemo(() => resolveUserFromStorage(), []);
  const role = String(user?.role || "").toLowerCase();
  const customerId = user?.id ?? user?.customer_id ?? null;
  const requestedRentalId = searchParams.get("rentalId") || "";
  const pendingRental = useMemo(() => {
    const pendingCarId = searchParams.get("car_id");
    const pendingStartDate = searchParams.get("start_date");
    const pendingEndDate = searchParams.get("end_date");

    if (!pendingCarId || !pendingStartDate || !pendingEndDate) {
      return null;
    }

    return {
      rental_id: null,
      customer_id: searchParams.get("customer_id") || customerId,
      car_id: Number(pendingCarId),
      start_date: pendingStartDate,
      end_date: pendingEndDate,
      total_price: Number(searchParams.get("total_price") || 0),
      deposit_amount: Number(searchParams.get("deposit_amount") || 0),
      model: searchParams.get("car_label") || `Car #${pendingCarId}`,
      brand_name: searchParams.get("brand_name") || "",
      image: searchParams.get("car_image") || "",
      fuel_type: searchParams.get("fuel_type") || "",
      transmission: searchParams.get("transmission") || "",
      seats: Number(searchParams.get("seats") || 0),
      isPendingBooking: true,
    };
  }, [searchParams, customerId]);

  const [plans, setPlans] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedRentalId, setSelectedRentalId] = useState(requestedRentalId);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [identityDocument, setIdentityDocument] = useState(null);
  const [licenseDocument, setLicenseDocument] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const readJsonSafely = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return null;
    }

    try {
      return await response.json();
    } catch {
      return null;
    }
  };

  const fetchPageData = async () => {
    try {
      setError("");

      const plansResponse = await fetch(`${API_BASE}/api/insurances`);
      const plansData = await readJsonSafely(plansResponse);

      if (!plansResponse.ok || !plansData?.success) {
        throw new Error(plansData?.message || "Unable to load insurance plans.");
      }

      setPlans(Array.isArray(plansData.plans) ? plansData.plans : []);

      if (role === "admin") {
        const requestsResponse = await fetch(`${API_BASE}/api/insurance-requests`);
        const requestsData = await readJsonSafely(requestsResponse);

        if (!requestsResponse.ok || !requestsData?.success) {
          throw new Error(requestsData?.message || "Unable to load insurance requests.");
        }

        setRequests(Array.isArray(requestsData.requests) ? requestsData.requests : []);
        setRentals([]);
        return;
      }

      if (!customerId) {
        throw new Error("Please login as a customer or admin to use the insurance page.");
      }

      const [rentalsResponse, requestsResponse] = await Promise.all([
        fetch(`${API_BASE}/api/customers/${customerId}/rentals`),
        fetch(`${API_BASE}/api/customers/${customerId}/insurance-requests`),
      ]);

      const rentalsData = await readJsonSafely(rentalsResponse);
      const requestsData = await readJsonSafely(requestsResponse);

      if (!rentalsResponse.ok || !rentalsData?.success) {
        throw new Error(rentalsData?.message || "Unable to load your rentals.");
      }

      if (!requestsResponse.ok || !requestsData?.success) {
        throw new Error(requestsData?.message || "Unable to load your insurance requests.");
      }

      const rentalItems = Array.isArray(rentalsData.rentals) ? rentalsData.rentals : [];

      setRentals(rentalItems);
      setRequests(Array.isArray(requestsData.requests) ? requestsData.requests : []);

      if (!selectedRentalId && rentalItems.length > 0 && !pendingRental) {
        setSelectedRentalId(String(requestedRentalId || rentalItems[0].rental_id));
      }
    } catch (fetchError) {
      console.error(fetchError);
      setError(fetchError.message || "Unable to load insurance information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, []);

  useEffect(() => {
    if (role === "admin" || !customerId) {
      return;
    }

    const intervalId = setInterval(() => {
      fetchPageData();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [role, customerId]);

  const selectedRental = useMemo(
    () => rentals.find((rental) => String(rental.rental_id) === String(selectedRentalId)) || null,
    [rentals, selectedRentalId]
  );
  const effectiveSelectedRental = selectedRental || pendingRental;
  const selectedPlan = useMemo(
    () => plans.find((plan) => String(plan.insurance_id) === String(selectedPlanId)) || null,
    [plans, selectedPlanId]
  );
  const rentalDays = useMemo(() => getRentalDays(effectiveSelectedRental), [effectiveSelectedRental]);
  const uploadedDocuments = useMemo(
    () => [identityDocument, licenseDocument].filter(Boolean),
    [identityDocument, licenseDocument]
  );
  const insurancePrice = Number(selectedPlan?.insurance_price || 0);
  const rentalPrice = Number(effectiveSelectedRental?.total_price || 0);
  const totalAmount = rentalPrice + insurancePrice;
  const heroImage = effectiveSelectedRental?.image || effectiveSelectedRental?.images?.[0] || "";
  const heroTitle = effectiveSelectedRental
    ? buildCarDisplayName(effectiveSelectedRental.brand_name, effectiveSelectedRental.model)
    : "Your Rental Vehicle";
  const missingSubmitRequirements = useMemo(() => {
    const missingItems = [];

    if (!effectiveSelectedRental) {
      missingItems.push("a rental booking");
    }

    if (!selectedPlanId) {
      missingItems.push("an insurance plan");
    }

    if (!identityDocument) {
      missingItems.push("your ID document");
    }

    if (!licenseDocument) {
      missingItems.push("your driver license");
    }

    return missingItems;
  }, [effectiveSelectedRental, selectedPlanId, identityDocument, licenseDocument]);

  const handleSubmitInsurance = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!customerId || !effectiveSelectedRental || !selectedPlanId) {
      setError("Please choose a rental booking and an insurance plan.");
      return;
    }

    if (uploadedDocuments.length < 2) {
      setError("Please upload both the ID document and driver license.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("customer_id", String(customerId));

      if (effectiveSelectedRental.rental_id) {
        formData.append("rental_id", String(effectiveSelectedRental.rental_id));
      } else {
        formData.append("start_date", String(effectiveSelectedRental.start_date));
        formData.append("end_date", String(effectiveSelectedRental.end_date));
        formData.append("total_price", String(effectiveSelectedRental.total_price || 0));
        formData.append("deposit_amount", String(effectiveSelectedRental.deposit_amount || 0));
      }

      formData.append("car_id", String(effectiveSelectedRental.car_id));
      formData.append("insurance_id", String(selectedPlanId));

      for (const documentFile of uploadedDocuments) {
        formData.append("documents", documentFile);
      }

      let response = await fetch(`${API_BASE}/api/insurance-requests`, {
        method: "POST",
        body: formData,
      });

      let result = await readJsonSafely(response);

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to submit insurance request.");
      }

      const createdRequestId = result?.request_id;
      const requestIdText = createdRequestId ? ` Request ID: ${createdRequestId}.` : "";
      setSuccessMessage(`Insurance request submitted and rental booking saved successfully.${requestIdText} The admin will review it shortly.`);
      setIdentityDocument(null);
      setLicenseDocument(null);
      setSelectedPlanId("");
      await fetchPageData();
    } catch (submitError) {
      console.error(submitError);
      setError(submitError.message || "Unable to submit insurance request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminAction = async (requestId, nextStatus, rentalId) => {
    try {
      setActionLoadingId(String(requestId));
      setError("");
      setSuccessMessage("");

      const response = await fetch(`${API_BASE}/api/insurance-requests/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
          rental_id: rentalId,
        }),
      });

      const result = await readJsonSafely(response);

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to update insurance request.");
      }

      setSuccessMessage(result.message || "Insurance request updated successfully.");
      await fetchPageData();
    } catch (actionError) {
      console.error(actionError);
      setError(actionError.message || "Unable to update insurance request.");
    } finally {
      setActionLoadingId("");
    }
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
          <Link to="/rent">Rent a Car</Link>
          <Link to="/buy">Buy a Car</Link>
          <Link to="/my-purchases">My Purchases</Link>
          <Link to="/insurance" className="active-link">
            Insurance
          </Link>
        </nav>
      </header>

      <section className="buy-hero">
        <div className="buy-hero-overlay"></div>

        <div className="buy-hero-content">
          <div className="buy-hero-text">
            <h1>{role === "admin" ? "Insurance Review" : "Rental Insurance"}</h1>
            <p>
              {role === "admin"
                ? "Review customer insurance requests, inspect uploaded documents, and approve or reject coverage."
                : "Select rental details, choose an insurance plan, upload required documents, and submit to complete booking before admin review."}
            </p>
          </div>
        </div>
      </section>

      <section style={{ width: "100%", margin: "0", padding: "40px 20px 60px" }}>
        <style>
          {`
            .insurance-shell {
              display: grid;
              gap: 22px;
            }

            .insurance-hero-card {
              position: relative;
              overflow: hidden;
              border-radius: 28px;
              border: 1px solid rgba(255, 70, 70, 0.18);
              background:
                radial-gradient(circle at 78% 28%, rgba(255, 45, 45, 0.2), transparent 18%),
                linear-gradient(115deg, rgba(10, 10, 10, 0.98) 20%, rgba(24, 10, 10, 0.96) 60%, rgba(80, 0, 0, 0.94) 100%);
              box-shadow: 0 18px 60px rgba(0, 0, 0, 0.34);
            }

            .insurance-hero-grid {
              position: relative;
              z-index: 2;
              display: grid;
              grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
              gap: 24px;
              align-items: center;
              padding: 34px;
            }

            .insurance-progress {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 14px;
              margin-top: 28px;
            }

            .insurance-progress-step {
              display: flex;
              align-items: center;
              gap: 12px;
            }

            .insurance-progress-number {
              width: 38px;
              height: 38px;
              border-radius: 999px;
              display: flex;
              align-items: center;
              justify-content: center;
              border: 1px solid rgba(255, 255, 255, 0.14);
              color: #ddd;
              font-weight: 800;
              background: rgba(255, 255, 255, 0.05);
              flex-shrink: 0;
            }

            .insurance-progress-number.active,
            .insurance-progress-number.done {
              background: linear-gradient(135deg, #c00016, #ff3434);
              border-color: rgba(255, 96, 96, 0.65);
              color: #fff;
              box-shadow: 0 0 20px rgba(255, 48, 48, 0.28);
            }

            .insurance-progress-copy {
              font-size: 14px;
              line-height: 1.35;
              color: rgba(255, 255, 255, 0.76);
            }

            .insurance-progress-copy strong {
              display: block;
              color: #fff;
              font-size: 15px;
              margin-bottom: 2px;
            }

            .insurance-booking-card {
              display: grid;
              grid-template-columns: 140px minmax(0, 1.6fr) repeat(3, minmax(120px, 0.7fr));
              gap: 18px;
              align-items: center;
              padding: 20px 24px;
              border-radius: 24px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: linear-gradient(180deg, rgba(24, 24, 24, 0.96), rgba(16, 16, 16, 0.98));
            }

            .insurance-booking-image {
              height: 82px;
              border-radius: 18px;
              overflow: hidden;
              background: linear-gradient(135deg, rgba(255, 80, 80, 0.18), rgba(255, 255, 255, 0.03));
              border: 1px solid rgba(255, 255, 255, 0.08);
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .insurance-booking-image img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }

            .insurance-content-grid {
              display: grid;
              grid-template-columns: minmax(0, 1.55fr) minmax(310px, 0.95fr);
              gap: 22px;
              align-items: start;
            }

            .insurance-section-card,
            .insurance-summary-card,
            .insurance-history-card {
              border-radius: 24px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: linear-gradient(180deg, rgba(19, 19, 19, 0.96), rgba(11, 11, 11, 0.98));
              box-shadow: 0 14px 32px rgba(0, 0, 0, 0.25);
            }

            .insurance-section-card {
              padding: 28px;
            }

            .insurance-plans-grid {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 18px;
              margin-top: 18px;
            }

            .insurance-plan-card {
              position: relative;
              padding: 24px 22px;
              border-radius: 22px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: radial-gradient(circle at top, rgba(255, 255, 255, 0.03), rgba(14, 14, 14, 0.98));
              cursor: pointer;
              transition: 0.22s ease;
            }

            .insurance-plan-card:hover {
              transform: translateY(-4px);
              border-color: rgba(255, 78, 78, 0.28);
            }

            .insurance-plan-card.selected {
              border-color: rgba(255, 78, 78, 0.6);
              box-shadow: 0 0 0 1px rgba(255, 78, 78, 0.2), 0 0 28px rgba(255, 56, 56, 0.14);
            }

            .insurance-plan-badge {
              position: absolute;
              top: -12px;
              left: 50%;
              transform: translateX(-50%);
              border-radius: 999px;
              padding: 7px 14px;
              background: linear-gradient(135deg, #d11d1d, #ff4b4b);
              color: #fff;
              font-size: 11px;
              font-weight: 800;
              letter-spacing: 0.08em;
            }

            .insurance-doc-grid {
              display: grid;
              gap: 14px;
              margin-top: 18px;
            }

            .insurance-doc-card {
              display: flex;
              justify-content: space-between;
              gap: 16px;
              align-items: center;
              border-radius: 20px;
              border: 1px solid rgba(255, 255, 255, 0.08);
              background: rgba(255, 255, 255, 0.03);
              padding: 18px 20px;
            }

            .insurance-upload-input {
              display: none;
            }

            .insurance-upload-button {
              display: inline-flex;
              align-items: center;
              gap: 8px;
              padding: 12px 16px;
              border-radius: 14px;
              border: 1px solid rgba(255, 255, 255, 0.12);
              color: #ff6767;
              font-weight: 700;
              cursor: pointer;
              white-space: nowrap;
              background: rgba(0, 0, 0, 0.32);
            }

            .insurance-summary-card {
              padding: 24px;
              position: relative;
            }

            .insurance-summary-row {
              display: flex;
              justify-content: space-between;
              gap: 16px;
              align-items: flex-start;
              color: rgba(255, 255, 255, 0.78);
              font-size: 15px;
              padding: 9px 0;
            }

            .insurance-summary-row strong {
              color: #fff;
            }

            .insurance-submit-button {
              width: 100%;
              border: none;
              border-radius: 18px;
              background: linear-gradient(90deg, #8f0000, #ff2d2d, #a10000);
              color: #fff;
              font-size: 28px;
              font-weight: 900;
              padding: 22px 24px;
              cursor: pointer;
              margin-top: 22px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;
            }

            .insurance-submit-button:disabled {
              opacity: 0.55;
              cursor: not-allowed;
            }

            .insurance-history-card {
              padding: 24px;
            }

            .insurance-history-grid {
              display: grid;
              gap: 16px;
              margin-top: 18px;
            }

            @media (max-width: 1180px) {
              .insurance-content-grid,
              .insurance-hero-grid {
                grid-template-columns: 1fr;
              }

              .insurance-summary-card {
                position: static;
              }

              .insurance-plans-grid {
                grid-template-columns: 1fr;
              }

              .insurance-booking-card {
                grid-template-columns: 1fr;
              }
            }

            @media (max-width: 760px) {
              .insurance-hero-grid,
              .insurance-section-card,
              .insurance-summary-card,
              .insurance-history-card {
                padding: 20px;
              }

              .insurance-progress {
                grid-template-columns: 1fr;
              }

              .insurance-doc-card {
                flex-direction: column;
                align-items: flex-start;
              }

              .insurance-submit-button {
                font-size: 20px;
                padding: 18px 20px;
                color: rgb(206, 41, 41);
              }
            }
          `}
        </style>
        {loading ? (
          <p style={{ textAlign: "center", fontSize: "22px" }}>Loading insurance page...</p>
        ) : error ? (
          <div style={{ textAlign: "center", marginBottom: "30px" }}>
            <p style={{ color: "#ff8e8e", fontSize: "18px" }}>{error}</p>
          </div>
        ) : null}

        {!loading && successMessage ? (
          <div
            style={{
              marginBottom: "24px",
              padding: "16px 18px",
              borderRadius: "18px",
              background: "rgba(85,214,141,0.12)",
              border: "1px solid rgba(85,214,141,0.28)",
              color: "#d8ffe6",
            }}
          >
            {successMessage}
          </div>
        ) : null}

        {!loading && role !== "admin" ? (
          <div className="insurance-shell">
            <div className="insurance-hero-card">
              <div className="insurance-hero-grid">
                <div>
                  <div style={{ fontSize: "48px", fontWeight: 900, lineHeight: 1.1, maxWidth: "540px" }}>
                    Complete Your Rental
                    <br />
                    <span style={{ color: "#ff3c3c" }}>Insurance is Mandatory</span>
                  </div>
                  <p style={{ margin: "18px 0 0", color: "rgba(255,255,255,0.78)", fontSize: "18px", lineHeight: 1.8, maxWidth: "520px" }}>
                    For your safety and peace of mind, insurance is required before the rental booking can be completed.
                  </p>

                  <div className="insurance-progress">
                    {[
                      { step: 1, title: "Select Car", subtitle: "& Dates", state: "done" },
                      { step: 2, title: "Insurance", subtitle: "(Required)", state: "active" },
                      { step: 3, title: "Complete", subtitle: "Booking", state: "pending" },
                    ].map((item) => (
                      <div key={item.step} className="insurance-progress-step">
                        <div className={`insurance-progress-number ${item.state}`}>
                          {item.step}
                        </div>
                        <div className="insurance-progress-copy">
                          <strong>{item.title}</strong>
                          <span style={{ color: item.state === "active" ? "#ff5a5a" : undefined }}>{item.subtitle}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "240px" }}>
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={heroTitle}
                      style={{ width: "100%", maxWidth: "460px", objectFit: "contain", filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.45))" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        maxWidth: "420px",
                        minHeight: "220px",
                        borderRadius: "24px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        background: "linear-gradient(135deg, rgba(255,60,60,0.16), rgba(255,255,255,0.03))",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <ShieldCheck size={110} color="#ff4b4b" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {effectiveSelectedRental ? (
              <div className="insurance-booking-card">
                <div className="insurance-booking-image">
                  {heroImage ? (
                    <img src={heroImage} alt={heroTitle} />
                  ) : (
                    <ShieldCheck size={34} color="#ff4b4b" />
                  )}
                </div>

                <div>
                  <div style={{ fontSize: "30px", fontWeight: 800 }}>{heroTitle}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginTop: "10px", color: "rgba(255,255,255,0.7)" }}>
                    {effectiveSelectedRental.fuel_type ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Fuel size={15} color="#ff5959" />
                        {effectiveSelectedRental.fuel_type}
                      </span>
                    ) : null}
                    {effectiveSelectedRental.transmission ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Cog size={15} color="#ff5959" />
                        {effectiveSelectedRental.transmission}
                      </span>
                    ) : null}
                    {effectiveSelectedRental.seats ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Users size={15} color="#ff5959" />
                        {effectiveSelectedRental.seats} Seats
                      </span>
                    ) : null}
                  </div>
                </div>

                <div>
                  <div style={{ color: "rgba(255,255,255,0.56)", fontSize: "13px", marginBottom: "8px" }}>Start Date</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700 }}>
                    <CalendarDays size={16} color="#ff4b4b" />
                    {effectiveSelectedRental.start_date}
                  </div>
                </div>

                <div>
                  <div style={{ color: "rgba(255,255,255,0.56)", fontSize: "13px", marginBottom: "8px" }}>End Date</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700 }}>
                    <CalendarDays size={16} color="#ff4b4b" />
                    {effectiveSelectedRental.end_date}
                  </div>
                </div>

                <div>
                  <div style={{ color: "rgba(255,255,255,0.56)", fontSize: "13px", marginBottom: "8px" }}>Total Days</div>
                  <div style={{ fontSize: "34px", fontWeight: 900, color: "#ff4949" }}>{rentalDays || "-"}</div>
                </div>
              </div>
            ) : (
              <div className="insurance-section-card">
                <p style={{ margin: 0, color: "#bbb", lineHeight: 1.7 }}>
                  Select a rental booking first to continue with the mandatory insurance step.
                </p>
              </div>
            )}

            <div className="insurance-content-grid">
              <form onSubmit={handleSubmitInsurance} style={{ display: "grid", gap: "22px" }}>
                {!pendingRental ? (
                  <div className="insurance-section-card">
                    <div style={{ display: "grid", gap: "10px" }}>
                      <h2 style={{ margin: 0, fontSize: "28px" }}>Rental Booking</h2>
                      <p style={{ margin: 0, color: "rgba(255,255,255,0.68)", lineHeight: 1.7 }}>
                        Choose which rental should be linked to this insurance request.
                      </p>
                    </div>

                    <label style={{ display: "grid", gap: "8px", marginTop: "18px" }}>
                      <span style={{ color: "#ddd", fontWeight: 700 }}>Select Rental Booking</span>
                      <select
                        value={selectedRentalId}
                        onChange={(event) => setSelectedRentalId(event.target.value)}
                        style={{
                          width: "100%",
                          background: "#141414",
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: "16px",
                          color: "#fff",
                          padding: "14px 16px",
                          fontSize: "15px",
                          outline: "none",
                          appearance: "auto",
                        }}
                      >
                        <option value="" style={{ background: "#1a1a1a", color: "#fff" }}>Choose a rental booking</option>
                        {rentals.map((rental) => (
                          <option key={rental.rental_id} value={String(rental.rental_id)} style={{ background: "#1a1a1a", color: "#fff" }}>
                            {rental.brand_name} {rental.model} ({rental.start_date} to {rental.end_date})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ) : null}

                <div className="insurance-section-card">
                  <div style={{ display: "grid", gap: "8px" }}>
                    <h2 style={{ margin: 0, fontSize: "34px" }}>1. Choose Your Insurance Plan</h2>
                    <p style={{ margin: 0, color: "rgba(255,255,255,0.68)", lineHeight: 1.7 }}>
                      Select the plan that best fits your needs.
                    </p>
                  </div>

                  <div className="insurance-plans-grid">
                    {plans.map((plan, index) => {
                      const isSelected = String(selectedPlanId) === String(plan.insurance_id);
                      const features = String(plan.coverage_details || "")
                        .split(/[,.]/)
                        .map((item) => item.trim())
                        .filter(Boolean);

                      return (
                        <button
                          key={plan.insurance_id}
                          type="button"
                          onClick={() => setSelectedPlanId(String(plan.insurance_id))}
                          className={`insurance-plan-card ${isSelected ? "selected" : ""}`}
                          style={{ color: "#fff", textAlign: "left" }}
                        >
                          {index === 1 ? <div className="insurance-plan-badge">MOST POPULAR</div> : null}

                          <div style={{ width: "74px", height: "74px", borderRadius: "22px", margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,80,80,0.2)" }}>
                            <ShieldCheck size={34} color="#ff4b4b" />
                          </div>

                          <div style={{ textAlign: "center" }}>
                            <div style={{ fontSize: "28px", fontWeight: 800 }}>{plan.insurance_type}</div>
                            <div style={{ marginTop: "10px", fontSize: "44px", fontWeight: 900, color: "#ff3d3d" }}>
                              ${Number(plan.insurance_price).toLocaleString()}
                              <span style={{ fontSize: "18px", color: "rgba(255,255,255,0.7)", fontWeight: 500 }}> / plan</span>
                            </div>
                          </div>

                          <div style={{ marginTop: "20px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "18px", display: "grid", gap: "10px" }}>
                            {(features.length > 0 ? features : ["Liability Coverage", "Collision Coverage"]).map((feature) => (
                              <div key={feature} style={{ display: "flex", gap: "10px", alignItems: "flex-start", color: "rgba(255,255,255,0.78)" }}>
                                <CheckCircle2 size={16} color="#ff4b4b" style={{ flexShrink: 0, marginTop: "2px" }} />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>

                          <div style={{ marginTop: "22px" }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: "14px",
                                padding: "14px 16px",
                                background: isSelected ? "linear-gradient(90deg, #b50012, #ff3333)" : "transparent",
                                border: isSelected ? "none" : "1px solid rgba(255, 89, 89, 0.5)",
                                fontWeight: 800,
                              }}
                            >
                              Choose Plan
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="insurance-section-card">
                  <div style={{ display: "grid", gap: "8px" }}>
                    <h2 style={{ margin: 0, fontSize: "34px" }}>2. Upload Required Documents</h2>
                    <p style={{ margin: 0, color: "rgba(255,255,255,0.68)", lineHeight: 1.7 }}>
                      Please upload the necessary documents to proceed.
                    </p>
                  </div>

                  <div className="insurance-doc-grid">
                    <div className="insurance-doc-card">
                      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                        <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FileText size={26} color="#ff4b4b" />
                        </div>
                        <div>
                          <div style={{ fontSize: "24px", fontWeight: 700 }}>Upload ID Document</div>
                          <div style={{ color: "rgba(255,255,255,0.62)", marginTop: "4px" }}>
                            Upload a clear image or PDF of your ID.
                          </div>
                          {identityDocument ? (
                            <div style={{ marginTop: "8px", color: "#ff8b8b" }}>{identityDocument.name}</div>
                          ) : null}
                        </div>
                      </div>

                      <label className="insurance-upload-button">
                        <Upload size={16} />
                        Upload File
                        <input
                          className="insurance-upload-input"
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          onChange={(event) => setIdentityDocument(event.target.files?.[0] || null)}
                        />
                      </label>
                    </div>

                    <div className="insurance-doc-card">
                      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                        <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FileText size={26} color="#ff4b4b" />
                        </div>
                        <div>
                          <div style={{ fontSize: "24px", fontWeight: 700 }}>Upload Driver License</div>
                          <div style={{ color: "rgba(255,255,255,0.62)", marginTop: "4px" }}>
                            Upload your valid driver license.
                          </div>
                          {licenseDocument ? (
                            <div style={{ marginTop: "8px", color: "#ff8b8b" }}>{licenseDocument.name}</div>
                          ) : null}
                        </div>
                      </div>

                      <label className="insurance-upload-button">
                        <Upload size={16} />
                        Upload File
                        <input
                          className="insurance-upload-input"
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          onChange={(event) => setLicenseDocument(event.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px", alignItems: "center", color: "rgba(255,255,255,0.6)", marginTop: "14px" }}>
                    <ShieldCheck size={15} color="#c9c9c9" />
                    Your documents are securely stored for admin review only.
                  </div>
                </div>

                <button
                  type="submit"
                  className="insurance-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Submitting Insurance Request..." : "Submit Insurance Request"}
                  <ArrowRight size={24} />
                </button>

                {!submitting && missingSubmitRequirements.length > 0 ? (
                  <div style={{ textAlign: "center", color: "rgba(255,255,255,0.62)", fontSize: "14px", marginTop: "-6px" }}>
                    Complete {missingSubmitRequirements.join(", ")} to finish the insurance request.
                  </div>
                ) : null}

                <div style={{ textAlign: "center", color: "rgba(255,255,255,0.54)", fontSize: "14px" }}>
                  By submitting, you agree to our Terms &amp; Conditions and Privacy Policy.
                </div>
              </form>

              <div style={{ display: "grid", gap: "22px" }}>
                <div className="insurance-summary-card">
                  <div style={{ fontSize: "30px", fontWeight: 800, marginBottom: "14px" }}>Summary</div>

                  <div className="insurance-summary-row">
                    <span>Car</span>
                    <strong style={{ textAlign: "right" }}>{heroTitle}</strong>
                  </div>
                  <div className="insurance-summary-row">
                    <span>Rental Period</span>
                    <strong style={{ textAlign: "right" }}>
                      {effectiveSelectedRental ? `${effectiveSelectedRental.start_date} - ${effectiveSelectedRental.end_date}` : "Select rental"}
                    </strong>
                  </div>
                  <div className="insurance-summary-row">
                    <span>Total Days</span>
                    <strong>{rentalDays || 0} Days</strong>
                  </div>

                  <div style={{ height: "1px", background: "rgba(255,255,255,0.08)", margin: "16px 0" }}></div>

                  <div className="insurance-summary-row">
                    <span>Rental Price</span>
                    <strong>{formatCurrency(rentalPrice)}</strong>
                  </div>
                  <div className="insurance-summary-row">
                    <span>Insurance Plan</span>
                    <strong>{selectedPlan?.insurance_type || "Not selected"}</strong>
                  </div>
                  <div className="insurance-summary-row">
                    <span>Insurance Cost</span>
                    <strong>{formatCurrency(insurancePrice)}</strong>
                  </div>
                  <div className="insurance-summary-row">
                    <span>Deposit</span>
                    <strong>{formatCurrency(effectiveSelectedRental?.deposit_amount || 0)}</strong>
                  </div>

                  <div style={{ height: "1px", background: "rgba(255,255,255,0.08)", margin: "16px 0" }}></div>

                  <div className="insurance-summary-row" style={{ fontSize: "18px" }}>
                    <span style={{ color: "#fff", fontWeight: 800 }}>Total Amount</span>
                    <strong style={{ color: "#ff4949", fontSize: "34px" }}>{formatCurrency(totalAmount)}</strong>
                  </div>

                  <div style={{ marginTop: "18px", borderRadius: "16px", background: "rgba(255,255,255,0.05)", padding: "14px 16px", color: "rgba(255,255,255,0.72)", lineHeight: 1.6 }}>
                    Your rental will be confirmed after the insurance request is submitted and reviewed by the admin.
                  </div>
                </div>

                <div className="insurance-history-card">
                  <h2 style={{ margin: 0, fontSize: "30px" }}>My Insurance Requests</h2>
                  <p style={{ color: "rgba(255,255,255,0.62)", lineHeight: 1.6, margin: "8px 0 0" }}>
                    Insurance Request Status updates automatically every 10 seconds.
                  </p>
                  <div style={{ height: "1px", background: "rgba(255,255,255,0.08)", margin: "14px 0 0" }}></div>
                  {requests.length === 0 ? (
                    <p style={{ color: "#bbb", lineHeight: 1.7, marginTop: "16px" }}>
                      No insurance requests yet. Submit the form to create your first request.
                    </p>
                  ) : (
                    <div className="insurance-history-grid">
                      {requests.map((request) => {
                        const normalizedStatus = String(request.request_status || "pending").toLowerCase();

                        return (
                          <div
                            key={request.request_id}
                            style={{
                              padding: "18px",
                              borderRadius: "18px",
                              background: "rgba(255,255,255,0.03)",
                              border: "1px solid rgba(255,255,255,0.06)",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", marginBottom: "10px" }}>
                              <div style={{ fontSize: "20px", fontWeight: 800 }}>
                                {buildCarDisplayName(request.brand_name, request.model)}
                              </div>
                              <span
                                style={{
                                  color: statusColor(normalizedStatus),
                                  background: statusBackground(normalizedStatus),
                                  border: `1px solid ${statusColor(normalizedStatus)}66`,
                                  borderRadius: "999px",
                                  padding: "4px 10px",
                                  fontWeight: 800,
                                  textTransform: "capitalize",
                                  fontSize: "13px",
                                  alignSelf: "flex-start",
                                }}
                              >
                                {normalizedStatus}
                              </span>
                            </div>

                            <div
                              style={{
                                margin: "0 0 10px",
                                borderRadius: "12px",
                                padding: "10px 12px",
                                background: statusBackground(normalizedStatus),
                                border: `1px solid ${statusColor(normalizedStatus)}44`,
                                color: statusColor(normalizedStatus),
                                fontWeight: 700,
                                lineHeight: 1.5,
                              }}
                            >
                              {customerStatusMessage(normalizedStatus)}
                            </div>

                            <p style={{ margin: "0 0 8px", color: "#ddd" }}>
                              Plan: {request.insurance_type}
                            </p>
                            <p style={{ margin: "0 0 8px", color: "#bbb" }}>
                              Rental: {request.rental_start_date || "N/A"} to {request.rental_end_date || "N/A"}
                            </p>

                            <div style={{ display: "grid", gap: "8px", marginTop: "12px" }}>
                              {Array.isArray(request.documents) && request.documents.length > 0 ? (
                                request.documents.map((document) => (
                                  <a
                                    key={document.document_id}
                                    href={`${API_BASE}${document.file_path}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: "#fff", textDecoration: "underline", display: "flex", alignItems: "center", gap: "8px" }}
                                  >
                                    <Upload size={15} color="#ff6600" />
                                    <span>{document.file_path.split("/").pop()}</span>
                                  </a>
                                ))
                              ) : (
                                <span style={{ color: "#888" }}>No documents linked.</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {!loading && role === "admin" ? (
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "24px",
              padding: "24px",
            }}
          >
            <h2 style={{ margin: "0 0 18px", fontSize: "32px" }}>Insurance Requests Queue</h2>
            {requests.length === 0 ? (
              <p style={{ color: "#bbb" }}>No insurance requests are waiting for review.</p>
            ) : (
              <div style={{ display: "grid", gap: "18px" }}>
                {requests.map((request) => {
                  const isPending = String(request.request_status || "pending").toLowerCase() === "pending";

                  return (
                    <div
                      key={request.request_id}
                      style={{
                        padding: "20px",
                        borderRadius: "20px",
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", marginBottom: "14px" }}>
                        <div>
                          <div style={{ fontSize: "24px", fontWeight: 900 }}>
                            {request.full_name}
                          </div>
                          <div style={{ color: "#bbb", marginTop: "6px" }}>
                            {request.email} {request.phone ? `• ${request.phone}` : ""}
                          </div>
                        </div>
                        <div style={{ color: statusColor(request.request_status), fontWeight: 800, textTransform: "capitalize" }}>
                          {request.request_status || "pending"}
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                        <div>
                          <h3 style={{ margin: "0 0 10px", fontSize: "18px" }}>Rented Car</h3>
                          <p style={{ margin: "0 0 6px", color: "#ddd" }}>
                            {request.brand_name} {request.model} ({request.year})
                          </p>
                          <p style={{ margin: 0, color: "#bbb" }}>
                            Rental #{request.rental_id || "N/A"} • {request.rental_start_date || "N/A"} to {request.rental_end_date || "N/A"}
                          </p>
                        </div>

                        <div>
                          <h3 style={{ margin: "0 0 10px", fontSize: "18px" }}>Selected Plan</h3>
                          <p style={{ margin: "0 0 6px", color: "#ddd" }}>{request.insurance_type}</p>
                          <p style={{ margin: "0 0 6px", color: "#bbb" }}>{request.coverage_details}</p>
                          <p style={{ margin: 0, color: "#ff6600", fontWeight: 800 }}>
                            ${Number(request.insurance_price).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div style={{ marginTop: "16px" }}>
                        <h3 style={{ margin: "0 0 10px", fontSize: "18px" }}>Uploaded Documents</h3>
                        <div style={{ display: "grid", gap: "8px" }}>
                          {Array.isArray(request.documents) && request.documents.length > 0 ? (
                            request.documents.map((document) => (
                              <a
                                key={document.document_id}
                                href={`${API_BASE}${document.file_path}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{ color: "#fff", textDecoration: "underline", display: "flex", alignItems: "center", gap: "8px" }}
                              >
                                <FileText size={15} color="#ff6600" />
                                <span>{document.file_path.split("/").pop()}</span>
                              </a>
                            ))
                          ) : (
                            <span style={{ color: "#888" }}>No documents linked.</span>
                          )}
                        </div>
                      </div>

                      {isPending ? (
                        <div style={{ display: "flex", gap: "12px", marginTop: "18px" }}>
                          <button
                            type="button"
                            disabled={actionLoadingId === String(request.request_id)}
                            onClick={() => handleAdminAction(request.request_id, "approved", request.rental_id)}
                            style={{
                              border: "none",
                              borderRadius: "16px",
                              padding: "14px 18px",
                              background: "rgba(85,214,141,0.18)",
                              color: "#d8ffe6",
                              fontWeight: 800,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <CheckCircle2 size={18} />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={actionLoadingId === String(request.request_id)}
                            onClick={() => handleAdminAction(request.request_id, "rejected", request.rental_id)}
                            style={{
                              border: "none",
                              borderRadius: "16px",
                              padding: "14px 18px",
                              background: "rgba(255,142,142,0.18)",
                              color: "#ffdada",
                              fontWeight: 800,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <XCircle size={18} />
                            Reject
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}