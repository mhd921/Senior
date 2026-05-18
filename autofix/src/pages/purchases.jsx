import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./buy.css";

function formatCountdown(endDateValue, nowMs) {
  if (!endDateValue) {
    return "No end date";
  }

  const endMs = new Date(endDateValue).getTime();
  if (Number.isNaN(endMs)) {
    return "No end date";
  }

  const diffMs = endMs - nowMs;
  if (diffMs <= 0) {
    return "Rental ended";
  }

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  return `${days}d ${hours}h ${minutes}m left`;
}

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

export default function PurchasesPage() {
  const navigate = useNavigate();
  const API_BASE = "http://localhost:5000";
  const customerId = resolveCustomerIdFromStorage();

  const [purchases, setPurchases] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [nowMs, setNowMs] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rentalsWarning, setRentalsWarning] = useState("");

  // review modal state
  const [reviewModalPurchase, setReviewModalPurchase] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // extend modal state
  const [extendModal, setExtendModal] = useState(null); // { rental }
  const [extendDate, setExtendDate] = useState("");
  const [extendSubmitting, setExtendSubmitting] = useState(false);
  const [extendError, setExtendError] = useState("");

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

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        if (!customerId) {
          setError("Please login as a customer to view your purchased cars.");
          setLoading(false);
          return;
        }

        const purchasesResponse = await fetch(`${API_BASE}/api/customers/${customerId}/purchases`);
        const purchasesData = await readJsonSafely(purchasesResponse);

        if (!purchasesResponse.ok || !purchasesData?.success) {
          throw new Error(purchasesData?.message || "Unable to load your purchased cars.");
        }

        setPurchases(Array.isArray(purchasesData.purchases) ? purchasesData.purchases : []);

        const rentalsFromPrimary = Array.isArray(purchasesData.rentals)
          ? purchasesData.rentals
          : null;

        if (rentalsFromPrimary) {
          setRentals(rentalsFromPrimary);
          setRentalsWarning("");
          return;
        }

        try {
          const rentalsResponse = await fetch(`${API_BASE}/api/customers/${customerId}/rentals`);
          const rentalsData = await readJsonSafely(rentalsResponse);

          if (!rentalsResponse.ok || !rentalsData?.success) {
            setRentals([]);
            setRentalsWarning("Rented cars are temporarily unavailable.");
          } else {
            setRentals(Array.isArray(rentalsData.rentals) ? rentalsData.rentals : []);
            setRentalsWarning("");
          }
        } catch {
          setRentals([]);
          setRentalsWarning("Rented cars are temporarily unavailable.");
        }
      } catch (fetchError) {
        console.error("Error fetching purchases:", fetchError);
        setError(fetchError.message || "Unable to load your customer cars.");
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, []);

  function openReviewModal(purchase) {
    setReviewModalPurchase(purchase);
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  }

  function closeReviewModal() {
    if (reviewSubmitting) return;
    setReviewModalPurchase(null);
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  }

  async function submitReview(event) {
    event.preventDefault();

    if (!reviewModalPurchase || !customerId) {
      setReviewError("Unable to identify purchase or customer.");
      return;
    }

    if (!Number.isInteger(reviewRating) || reviewRating < 1 || reviewRating > 5) {
      setReviewError("Please select a rating from 1 to 5 stars.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");

      const response = await fetch(`${API_BASE}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          car_id: reviewModalPurchase.car_id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });

      const data = await readJsonSafely(response);
      if (!response.ok || !data?.success || !data?.review) {
        throw new Error(data?.message || "Unable to submit review.");
      }

      setPurchases((prev) => prev.map((purchase) => (
        purchase.car_id === reviewModalPurchase.car_id
          ? { ...purchase, customer_review: data.review }
          : purchase
      )));

      closeReviewModal();
    } catch (submitError) {
      setReviewError(submitError.message || "Unable to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  function renderStars(rating) {
    return "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(rating);
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // helpers for extend modal
  function openExtendModal(rental) {
    setExtendModal(rental);
    setExtendDate("");
    setExtendError("");
  }

  function closeExtendModal() {
    setExtendModal(null);
    setExtendDate("");
    setExtendError("");
  }

  function calcDailyRate(rental) {
    const s = new Date(rental.start_date);
    const e = new Date(rental.end_date);
    const days = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
    return Number(rental.total_price || 0) / days;
  }

  function calcExtensionCost() {
    if (!extendModal || !extendDate) return null;
    const currentEnd = new Date(extendModal.end_date);
    const newEnd = new Date(extendDate);
    const extraDays = Math.round((newEnd - currentEnd) / (1000 * 60 * 60 * 24));
    if (extraDays <= 0) return null;
    return { days: extraDays, cost: extraDays * calcDailyRate(extendModal) };
  }

  async function submitExtend() {
    const calc = calcExtensionCost();
    if (!calc) { setExtendError("Please choose a date after the current end date."); return; }
    setExtendSubmitting(true);
    setExtendError("");
    try {
      const res = await fetch(`${API_BASE}/api/rentals/${extendModal.rental_id}/extend`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_end_date: extendDate, extra_cost: calc.cost }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to extend rental.");
      setRentals(prev => prev.map(r =>
        r.rental_id === extendModal.rental_id
          ? { ...r, end_date: extendDate, total_price: Number(r.total_price) + calc.cost }
          : r
      ));
      closeExtendModal();
    } catch (err) {
      setExtendError(err.message);
    } finally {
      setExtendSubmitting(false);
    }
  }

  const extCalc = calcExtensionCost();
  const extMinDate = extendModal
    ? new Date(new Date(extendModal.end_date).getTime() + 86400000).toISOString().split("T")[0]
    : "";

  return (
    <div className="buy-page">
      {reviewModalPurchase ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1050,
            background: "rgba(0,0,0,0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <form
            onSubmit={submitReview}
            style={{
              width: "100%",
              maxWidth: 520,
              borderRadius: 16,
              background: "#141414",
              border: "1px solid rgba(255,255,255,0.12)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
              padding: "24px",
              display: "grid",
              gap: "14px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: 24, color: "#fff" }}>Write Review</h3>
            <p style={{ margin: 0, color: "rgba(255,255,255,0.66)" }}>
              {reviewModalPurchase.brand_name} {reviewModalPurchase.model}
            </p>

            <div>
              <div style={{ marginBottom: 8, fontWeight: 700, color: "#fff" }}>Rating</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    style={{
                      border: "1px solid rgba(255,255,255,0.18)",
                      borderRadius: 10,
                      padding: "8px 10px",
                      background: reviewRating >= star ? "rgba(245,158,11,0.2)" : "transparent",
                      color: reviewRating >= star ? "#f59e0b" : "#cfcfcf",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {star} ★
                  </button>
                ))}
              </div>
            </div>

            <label style={{ display: "grid", gap: 8 }}>
              <span style={{ fontWeight: 700, color: "#fff" }}>Comment</span>
              <textarea
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                rows={4}
                placeholder="Share your experience with this car..."
                style={{
                  background: "#0f0f0f",
                  border: "1px solid rgba(255,255,255,0.14)",
                  borderRadius: 10,
                  color: "#fff",
                  padding: "10px 12px",
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "inherit",
                }}
              />
            </label>

            {reviewError ? (
              <p style={{ margin: 0, color: "#f87171", fontSize: 14 }}>{reviewError}</p>
            ) : null}

            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={reviewSubmitting}
                style={{
                  flex: 1,
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "transparent",
                  color: "#fff",
                  padding: "10px 12px",
                  fontWeight: 700,
                  cursor: reviewSubmitting ? "not-allowed" : "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reviewSubmitting}
                style={{
                  flex: 1,
                  borderRadius: 10,
                  border: "none",
                  background: reviewSubmitting ? "#555" : "#f59e0b",
                  color: "#111",
                  padding: "10px 12px",
                  fontWeight: 800,
                  cursor: reviewSubmitting ? "not-allowed" : "pointer",
                }}
              >
                {reviewSubmitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Extend Rental Modal */}
      {extendModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(0,0,0,0.75)", display: "flex",
          alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: "#1a1a1a", borderRadius: 16, padding: "36px 32px",
            width: "100%", maxWidth: 440,
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          }}>
            <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
              Extend Rental
            </h2>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
              {extendModal.brand_name} {extendModal.model} &mdash; {extendModal.year}
            </p>

            <div style={{ marginBottom: 18 }}>
              <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, fontWeight: 600, marginBottom: 4, letterSpacing: "0.05em" }}>CURRENT END DATE</div>
              <div style={{ color: "#f59e0b", fontSize: 18, fontWeight: 700 }}>
                {new Date(extendModal.end_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
                NEW END DATE
              </label>
              <input
                type="date"
                min={extMinDate}
                value={extendDate}
                onChange={e => { setExtendDate(e.target.value); setExtendError(""); }}
                style={{
                  width: "100%", background: "#111", border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 8, padding: "10px 14px", color: "#fff", fontSize: 15,
                  outline: "none", boxSizing: "border-box",
                }}
              />
            </div>

            {extCalc && (
              <div style={{
                background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)",
                borderRadius: 10, padding: "14px 18px", marginBottom: 18,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Extra days</span>
                  <span style={{ color: "#fff", fontWeight: 600 }}>{extCalc.days} day{extCalc.days !== 1 ? "s" : ""}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Additional cost</span>
                  <span style={{ color: "#f59e0b", fontWeight: 700, fontSize: 17 }}>${extCalc.cost.toFixed(2)}</span>
                </div>
              </div>
            )}

            {extendError && (
              <p style={{ color: "#f87171", fontSize: 13, marginBottom: 14 }}>{extendError}</p>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={closeExtendModal}
                style={{
                  flex: 1, padding: "11px 0", borderRadius: 9, border: "1px solid rgba(255,255,255,0.15)",
                  background: "transparent", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={submitExtend}
                disabled={extendSubmitting || !extCalc}
                style={{
                  flex: 1, padding: "11px 0", borderRadius: 9, border: "none",
                  background: extendSubmitting || !extCalc ? "#555" : "#f59e0b",
                  color: "#000", fontSize: 14, fontWeight: 700,
                  cursor: extendSubmitting || !extCalc ? "not-allowed" : "pointer",
                }}
              >
                {extendSubmitting ? "Extending…" : "Confirm Extension"}
              </button>
            </div>
          </div>
        </div>
      )}
      <header className="buy-navbar">
        <div className="buy-logo">
          <span className="logo-auto">AUTO</span>
          <span className="logo-fix">FIX</span>
        </div>

        <nav className="buy-nav-links">
          <Link to="/home">Home</Link>
          <Link to="/buy">Buy a Car</Link>
          <Link to="/my-purchases" className="active-link">
            My Purchases
          </Link>
        </nav>
      </header>

      <section className="buy-hero">
        <div className="buy-hero-overlay"></div>

        <div className="buy-hero-content">
          <div className="buy-hero-text">
            <h1>My Purchased Cars</h1>
            <p>
              Review all vehicles you have already purchased through AutoFix.
            </p>
          </div>
        </div>
      </section>

      <section className="buy-cars-section">
        {loading ? (
          <p style={{ textAlign: "center", fontSize: "22px" }}>
            Loading your customer cars...
          </p>
        ) : error ? (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "22px", color: "#ff8e8e", marginBottom: "20px" }}>
              {error}
            </p>
            <button
              type="button"
              onClick={() => navigate("/buy")}
              className="details-btn"
              style={{ maxWidth: "240px", margin: "0 auto" }}
            >
              Go to Buy Page
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "40px" }}>
            <div>
              <h2 style={{ margin: "0 0 18px", fontSize: "34px", color: "#fff" }}>My Rented Cars</h2>
              {rentalsWarning ? (
                <p style={{ color: "#ffb3b3", margin: "0 0 16px" }}>{rentalsWarning}</p>
              ) : null}
              {rentals.length === 0 ? (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <p style={{ textAlign: "center", fontSize: "20px", marginBottom: "20px" }}>
                    You have no rentals yet.
                  </p>
                  <Link to="/rent" className="details-btn" style={{ maxWidth: "240px", margin: "0 auto" }}>
                    Browse Rentals
                  </Link>
                </div>
              ) : (
                <div className="cars-grid">
                  {rentals.map((rental) => {
                    const mainImage =
                      Array.isArray(rental.images) && rental.images.length > 0
                        ? rental.images[0]
                        : rental.image || "/images/cars/default-car.jpg";

                    const countdown = formatCountdown(rental.end_date, nowMs);
                    const endMs = rental.end_date ? new Date(rental.end_date).getTime() : null;
                    const isEnded = endMs !== null && endMs <= nowMs;
                    const daysLeft = endMs !== null ? Math.ceil((endMs - nowMs) / (1000 * 60 * 60 * 24)) : null;
                    const isExpiringSoon = !isEnded && daysLeft !== null && daysLeft <= 3;

                    return (
                      <div className="car-card" key={rental.rental_id}>
                        <div className="car-image-wrap">
                          <img
                            src={mainImage}
                            alt={`${rental.brand_name} ${rental.model}`}
                            className="car-image"
                          />
                        </div>

                        <div className="car-card-body">
                          <h3>
                            {rental.brand_name} {rental.model}
                          </h3>

                          <p className="car-year">
                            {rental.year} • {rental.color_name}
                          </p>

                          <div className="car-meta">
                            <span>{Number(rental.mileage).toLocaleString()} km</span>
                            <span>{rental.transmission}</span>
                          </div>

                          <div style={{ color: "#ffb3b3", fontWeight: "700", marginTop: "8px" }}>
                            {countdown}
                          </div>

                          <p style={{ color: "#bbb", fontSize: "14px", marginTop: "10px", marginBottom: "4px" }}>
                            From: {rental.start_date || "N/A"}
                          </p>
                          <p style={{ color: "#bbb", fontSize: "14px", marginBottom: "14px" }}>
                            To: {rental.end_date || "N/A"}
                          </p>

                          <Link
                            to={`/details/${rental.car_id}`}
                            className="details-btn"
                          >
                            View Car
                          </Link>

                          {isEnded && (
                            <Link
                              to={`/rent?carId=${rental.car_id}`}
                              className="details-btn"
                              style={{ marginTop: "10px", background: "#22c55e", borderColor: "#22c55e" }}
                            >
                              Rent Again
                            </Link>
                          )}

                          {isExpiringSoon && (
                            <button
                              onClick={() => openExtendModal(rental)}
                              className="details-btn"
                              style={{ marginTop: "10px", background: "#f59e0b", borderColor: "#f59e0b", border: "none", cursor: "pointer", width: "100%" }}
                            >
                              Extend Rental
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h2 style={{ margin: "0 0 18px", fontSize: "34px", color: "#fff" }}>My Purchased Cars</h2>
              {purchases.length === 0 ? (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <p style={{ textAlign: "center", fontSize: "20px", marginBottom: "20px" }}>
                    You have not purchased any cars yet.
                  </p>
                  <Link to="/buy" className="details-btn" style={{ maxWidth: "240px", margin: "0 auto" }}>
                    Browse Cars
                  </Link>
                </div>
              ) : (
                <div className="cars-grid">
                  {purchases.map((purchase) => {
                    const mainImage =
                      Array.isArray(purchase.images) && purchase.images.length > 0
                        ? purchase.images[0]
                        : purchase.image || "/images/cars/default-car.jpg";
                    const existingReview = purchase.customer_review || null;

                    return (
                      <div className="car-card" key={purchase.sale_id}>
                        <div className="car-image-wrap">
                          <img
                            src={mainImage}
                            alt={`${purchase.brand_name} ${purchase.model}`}
                            className="car-image"
                          />
                        </div>

                        <div className="car-card-body">
                          <h3>
                            {purchase.brand_name} {purchase.model}
                          </h3>

                          <p className="car-year">
                            {purchase.year} • {purchase.color_name}
                          </p>

                          <div className="car-meta">
                            <span>{Number(purchase.mileage).toLocaleString()} km</span>
                            <span>{purchase.transmission}</span>
                          </div>

                          <div className="car-price">
                            Paid ${Number(purchase.sale_price || 0).toLocaleString()}
                          </div>

                          <p style={{ color: "#bbb", fontSize: "14px", marginBottom: "12px" }}>
                            Payment: {purchase.payment_method || "N/A"}
                          </p>

                          <p style={{ color: "#999", fontSize: "13px", marginBottom: "16px" }}>
                            Purchased on {purchase.sale_date || "N/A"}
                          </p>

                          <div
                            style={{
                              marginBottom: "14px",
                              borderRadius: 10,
                              border: "1px solid rgba(255,255,255,0.12)",
                              background: "rgba(255,255,255,0.04)",
                              padding: "10px 12px",
                            }}
                          >
                            <div style={{ fontSize: 13, color: "#ddd", fontWeight: 700, marginBottom: 6 }}>
                              Review Status
                            </div>
                            {existingReview ? (
                              <>
                                <div style={{ color: "#4ade80", fontWeight: 800, fontSize: 13, marginBottom: 4 }}>
                                  Submitted
                                </div>
                                <div style={{ color: "#f59e0b", fontWeight: 800, fontSize: 13, marginBottom: 4 }}>
                                  {renderStars(Number(existingReview.rating || 0))}
                                </div>
                                <div style={{ color: "#d1d5db", fontSize: 13 }}>
                                  {existingReview.comment || "No comment added."}
                                </div>
                              </>
                            ) : (
                              <div style={{ color: "#facc15", fontWeight: 800, fontSize: 13 }}>
                                Not reviewed yet
                              </div>
                            )}
                          </div>

                          <Link to={`/details/${purchase.car_id}`} className="details-btn">
                            View Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => openReviewModal(purchase)}
                            disabled={Boolean(existingReview)}
                            className="details-btn"
                            style={{
                              marginTop: "10px",
                              background: existingReview ? "#2f2f2f" : "#f59e0b",
                              borderColor: existingReview ? "#3a3a3a" : "#f59e0b",
                              color: existingReview ? "#a3a3a3" : "#111",
                              cursor: existingReview ? "not-allowed" : "pointer",
                            }}
                          >
                            {existingReview ? "Review Submitted" : "Write Review"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="buy-footer">© 2026 AutoFix. All rights reserved.</footer>
    </div>
  );
}
