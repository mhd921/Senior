import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { resolveMediaUrl } from "../utils/mediaUrl";
import {
  LayoutDashboard, Car, ShieldCheck, ScrollText, LogOut, Bell, User,
  ChevronDown, RefreshCw, Wrench, Edit2, Trash2, Check, X, ArrowRight,
  Users, FileText, AlertCircle,
} from "lucide-react";

const API_BASE = "http://localhost:5000";

function getInitials(name) {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
}

function toPublicDocumentUrl(filePath) {
  if (!filePath) return "";
  const normalized = String(filePath).replace(/\\/g, "/").trim();

  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }

  if (normalized.startsWith("/uploads/")) {
    return `${API_BASE}${normalized}`;
  }

  if (normalized.startsWith("uploads/")) {
    return `${API_BASE}/${normalized}`;
  }

  const uploadsIndex = normalized.toLowerCase().lastIndexOf("/uploads/");
  if (uploadsIndex >= 0) {
    return `${API_BASE}${normalized.slice(uploadsIndex)}`;
  }

  const fileName = normalized.split("/").pop();
  if (!fileName) return "";

  return `${API_BASE}/uploads/insurance-documents/${fileName}`;
}

const TABS = [
  { id: "overview",   icon: LayoutDashboard, label: "Overview"         },
  { id: "inventory",  icon: Car,             label: "Inventory"        },
  { id: "insurance",  icon: ShieldCheck,     label: "Insurance"        },
  { id: "logs",       icon: ScrollText,      label: "Activity Logs"    },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const [adminUser,        setAdminUser]        = useState(null);
  const [activeTab,        setActiveTab]        = useState("overview");

  // ── Inventory state ──────────────────────────────────────────────────────────
  const [cars,             setCars]             = useState([]);
  const [brands,           setBrands]           = useState([]);
  const [colors,           setColors]           = useState([]);
  const [carsLoading,      setCarsLoading]      = useState(false);
  const [showEditCarModal, setShowEditCarModal] = useState(false);
  const [editingCarId,     setEditingCarId]     = useState(null);
  const [carForm,          setCarForm]          = useState({});
  const [updatingId,       setUpdatingId]       = useState(null);

  // ── Add Car state ─────────────────────────────────────────────────────────────
  const [showAddCarModal,  setShowAddCarModal]  = useState(false);
  const [addingCar,        setAddingCar]        = useState(false);
  const [addCarForm,       setAddCarForm]       = useState({
    brand_id: "", model: "", year: "", color_id: "", price: "",
    mileage: "", seats: "", transmission: "Automatic", fuel_type: "Petrol",
    description: "", availability_status: "available",
  });
  const [mainImageFile,    setMainImageFile]    = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);
  const [extraImages,      setExtraImages]      = useState([]); // [{ file, preview }]

  // ── Insurance state ──────────────────────────────────────────────────────────
  const [insuranceReqs,    setInsuranceReqs]    = useState([]);
  const [insLoading,       setInsLoading]       = useState(false);
  const [insUpdatingId,    setInsUpdatingId]    = useState(null);

  // ── Logs state ───────────────────────────────────────────────────────────────
  const [logs,             setLogs]             = useState([]);
  const [logsLoading,      setLogsLoading]      = useState(false);
  const [logsError,        setLogsError]        = useState("");
  const [logSearch,        setLogSearch]        = useState("");
  const [logFilter,        setLogFilter]        = useState("all");

  // ── Auth guard ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const raw  = localStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;
    if (!user || String(user.role || "").toLowerCase() !== "admin") {
      navigate("/");
      return;
    }
    setAdminUser(user);
  }, [navigate]);

  // ── Fetch inventory ───────────────────────────────────────────────────────────
  const fetchInventory = async () => {
    setCarsLoading(true);
    try {
      const [carsRes, brandsRes, colorsRes] = await Promise.all([
        fetch(`${API_BASE}/api/cars`),
        fetch(`${API_BASE}/api/brands`),
        fetch(`${API_BASE}/api/colors`),
      ]);
      const [carsData, brandsData, colorsData] = await Promise.all([
        carsRes.json(), brandsRes.json(), colorsRes.json(),
      ]);
      // GET /api/cars returns raw array; GET /api/brands may return { success, brands } or raw array; GET /api/colors returns raw array
      setCars(Array.isArray(carsData) ? carsData : []);
      const brandsArr = Array.isArray(brandsData) ? brandsData
        : (brandsData?.success && Array.isArray(brandsData.brands)) ? brandsData.brands : [];
      setBrands(brandsArr);
      setColors(Array.isArray(colorsData) ? colorsData : []);
    } catch (e) {
      console.error("fetchInventory:", e);
    } finally {
      setCarsLoading(false);
    }
  };

  // ── Fetch insurance ────────────────────────────────────────────────────────────
  const fetchInsurance = async () => {
    setInsLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/api/insurance-requests`);
      const data = await res.json();
      if (data?.success) setInsuranceReqs(Array.isArray(data.requests) ? data.requests : []);
    } catch (e) {
      console.error("fetchInsurance:", e);
    } finally {
      setInsLoading(false);
    }
  };

  // ── Fetch logs ────────────────────────────────────────────────────────────────
  const fetchLogs = async () => {
    setLogsLoading(true);
    setLogsError("");
    try {
      const res  = await fetch(`${API_BASE}/api/staff/logs`);
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Failed to load logs.");
      setLogs(Array.isArray(data.logs) ? data.logs : []);
    } catch (e) {
      setLogsError(e.message);
    } finally {
      setLogsLoading(false);
    }
  };

  // ── Auto-fetch on tab switch ───────────────────────────────────────────────────
  useEffect(() => {
    if (!adminUser) return;
    if (activeTab === "inventory" || activeTab === "overview") fetchInventory();
    if (activeTab === "insurance") fetchInsurance();
    if (activeTab === "logs")      fetchLogs();
  }, [activeTab, adminUser]);

  // ── Car edit helpers ──────────────────────────────────────────────────────────
  const openEditCarModal = (car) => {
    setEditingCarId(car.car_id);
    setCarForm({
      brand_id:           car.brand_id           ?? "",
      model:              car.model              ?? "",
      year:               car.year               ?? "",
      color_id:           car.color_id           ?? "",
      price:              car.price              ?? "",
      mileage:            car.mileage            ?? "",
      availability_status: car.availability_status ?? "available",
      description:        car.description        ?? "",
    });
    setShowEditCarModal(true);
  };

  const submitCarForm = async () => {
    if (!editingCarId) return;
    setUpdatingId(editingCarId);
    try {
      const payload = Object.fromEntries(Object.entries(carForm).filter(([, v]) => v !== ""));
      const res  = await fetch(`${API_BASE}/api/cars/${editingCarId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Update failed.");
      setCars(prev => prev.map(c => c.car_id === editingCarId ? { ...c, ...data.car } : c));
      setShowEditCarModal(false);
    } catch (e) {
      alert(e.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteCar = async (carId) => {
    if (!window.confirm("Remove this car from inventory?")) return;
    setUpdatingId(carId);
    try {
      const res  = await fetch(`${API_BASE}/api/cars/${carId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Delete failed.");
      setCars(prev => prev.filter(c => c.car_id !== carId));
    } catch (e) {
      alert(e.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // ── Add Car helpers ───────────────────────────────────────────────────────────
  const openAddCarModal = () => {
    setAddCarForm({
      brand_id: "", model: "", year: "", color_id: "", price: "",
      mileage: "", seats: "", transmission: "Automatic", fuel_type: "Petrol",
      description: "", availability_status: "available",
    });
    setMainImageFile(null);
    setMainImagePreview(null);
    setExtraImages([]);
    setShowAddCarModal(true);
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
  };

  const handleExtraImagesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    setExtraImages(prevImages => {
      const remainingSlots = Math.max(0, 4 - prevImages.length);
      const nextImages = selectedFiles.slice(0, remainingSlots).map(file => ({
        file,
        preview: URL.createObjectURL(file),
      }));
      return [...prevImages, ...nextImages];
    });

    e.target.value = "";
  };

  const removeExtraImage = (idx) => {
    setExtraImages(prev => prev.filter((_, i) => i !== idx));
  };

  const submitAddCar = async () => {
    if (!addCarForm.model.trim() || !addCarForm.price) {
      alert("Model and price are required.");
      return;
    }
    setAddingCar(true);
    try {
      const fd = new FormData();
      Object.entries(addCarForm).forEach(([k, v]) => { if (v !== "") fd.append(k, v); });
      if (mainImageFile) fd.append("main_image", mainImageFile);
      extraImages.forEach(image => fd.append("extra_images", image.file));

      const res  = await fetch(`${API_BASE}/api/cars`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Failed to create car.");
      setCars(prev => [data.car, ...prev]);
      setShowAddCarModal(false);
    } catch (e) {
      alert(e.message);
    } finally {
      setAddingCar(false);
    }
  };

  // ── Insurance helpers ─────────────────────────────────────────────────────────
  const updateInsurance = async (id, status) => {
    setInsUpdatingId(id);
    try {
      const res  = await fetch(`${API_BASE}/api/insurance-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Update failed.");
      setInsuranceReqs(prev => prev.map(r => r.request_id === id ? { ...r, status, request_status: status } : r));
    } catch (e) {
      alert(e.message);
    } finally {
      setInsUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // ── Logs filtered ────────────────────────────────────────────────────────────
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const act  = String(log.activity  || "").toLowerCase();
      const name = String(log.staff_name || "").toLowerCase();
      const matchSearch = !logSearch ||
        act.includes(logSearch.toLowerCase()) ||
        name.includes(logSearch.toLowerCase());
      const matchFilter = logFilter === "all" ||
        (logFilter === "login"          && act.includes("logged into")) ||
        (logFilter === "accepted"       && (act.includes("accepted") || act.includes("scheduled"))) ||
        (logFilter === "started"        && (act.includes("started") || act.includes("in-progress"))) ||
        (logFilter === "completed"      && act.includes("completed")) ||
        (logFilter === "specialization" && act.includes("specialization"));
      return matchSearch && matchFilter;
    });
  }, [logs, logSearch, logFilter]);

  const displayName = adminUser?.full_name || adminUser?.name || "Admin";

  // ── Render ─────────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "Inter, sans-serif" }}>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* ═══ SIDEBAR ═══════════════════════════════════════════════════════════════ */}
      <aside style={{
        width: 230, position: "fixed", inset: "0 auto 0 0",
        background: "#111", borderRight: "1px solid rgba(255,255,255,0.07)",
        display: "flex", flexDirection: "column", zIndex: 200,
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, background: "#ef4444", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Wrench size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>AutoFix</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", letterSpacing: "0.06em" }}>ADMIN PANEL</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 10px", flex: 1 }}>
          {TABS.map(({ id, icon: Icon, label }) => {
            const isActive = activeTab === id;
            return (
              <div
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px", borderRadius: 10, marginBottom: 3, cursor: "pointer",
                  background: isActive ? "#ef4444" : "transparent",
                  color: isActive ? "#fff" : "rgba(255,255,255,0.5)",
                  fontSize: 13, fontWeight: isActive ? 600 : 400,
                  transition: "background 0.15s",
                }}
              >
                <Icon size={16} />
                <span style={{ flex: 1 }}>{label}</span>
              </div>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: "12px 10px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <div
            onClick={handleLogout}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 10, cursor: "pointer",
              color: "rgba(255,255,255,0.45)", fontSize: 13,
              transition: "color 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.45)"}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* ═══ CONTENT ════════════════════════════════════════════════════════════════ */}
      <div style={{ marginLeft: 230, flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* Header */}
        <header style={{
          position: "sticky", top: 0, zIndex: 100,
          background: "#111", borderBottom: "1px solid rgba(255,255,255,0.07)",
          height: 64, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <h1 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
            {TABS.find(t => t.id === activeTab)?.label ?? "Admin Dashboard"}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Bell size={20} color="rgba(255,255,255,0.55)" style={{ cursor: "pointer" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 9, cursor: "pointer" }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "linear-gradient(135deg,#ef4444,#dc2626)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700,
              }}>{getInitials(displayName)}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.38)" }}>Administrator</div>
              </div>
              <ChevronDown size={14} color="rgba(255,255,255,0.3)" />
            </div>
          </div>
        </header>

        <main style={{ padding: 28, flex: 1 }}>

          {/* ══ OVERVIEW TAB ═══════════════════════════════════════════════════════ */}
          {activeTab === "overview" && (
            <>
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Dashboard Overview</h2>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0 }}>Welcome back, {displayName}!</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
                {[
                  { label: "Total Cars",     value: cars.length,                             icon: Car,         color: "#ef4444", bg: "rgba(239,68,68,0.12)"  },
                  { label: "Insurance Reqs", value: insuranceReqs.length,                    icon: ShieldCheck, color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
                  { label: "Pending Approvals", value: insuranceReqs.filter(r => r.status === "pending").length, icon: AlertCircle, color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
                  { label: "Brands",         value: brands.length,                           icon: FileText,    color: "#43d17a", bg: "rgba(67,209,122,0.12)" },
                ].map(({ label, value, icon: Icon, color, bg }) => (
                  <div key={label} style={{
                    background: "#141414", borderRadius: 14, padding: "20px 22px",
                    border: "1px solid rgba(255,255,255,0.06)",
                    display: "flex", alignItems: "center", gap: 16,
                  }}>
                    <div style={{ width: 48, height: 48, borderRadius: 13, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={22} color={color} />
                    </div>
                    <div>
                      <p style={{ fontSize: 12, color: "rgba(255,255,255,0.42)", margin: "0 0 2px" }}>{label}</p>
                      <p style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>{carsLoading ? "…" : value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ background: "#141414", borderRadius: 16, padding: 24, border: "1px solid rgba(255,255,255,0.06)" }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 16px" }}>Quick Actions</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {[
                      { label: "Manage Inventory", tab: "inventory" },
                      { label: "Review Insurance Requests", tab: "insurance" },
                      { label: "View Activity Logs", tab: "logs" },
                    ].map(({ label, tab }) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                          background: "#1e1e1e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10,
                          padding: "10px 16px", color: "#fff", fontSize: 13, cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          transition: "border-color 0.15s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)"}
                        onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"}
                      >
                        {label} <ArrowRight size={14} />
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{
                  borderRadius: 16, padding: 24,
                  background: "linear-gradient(135deg,#1b0606 0%,#1e0c0c 55%,#141414 100%)",
                  border: "1px solid rgba(239,68,68,0.14)",
                }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(239,68,68,0.13)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                    <Wrench size={20} color="#ef4444" />
                  </div>
                  <p style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px" }}>AutoFix Administration</p>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", margin: 0, lineHeight: 1.6 }}>
                    Manage your entire fleet, review insurance applications, and monitor staff activity — all from one place.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* ══ INVENTORY TAB ══════════════════════════════════════════════════════ */}
          {activeTab === "inventory" && (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Car Inventory</h2>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0 }}>{cars.length} vehicles in database</p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={openAddCarModal}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 7,
                      background: "#ef4444", color: "#fff", border: "none",
                      borderRadius: 9, padding: "8px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    + Add Car
                  </button>
                  <button
                    onClick={fetchInventory}
                    disabled={carsLoading}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 7,
                      background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 9, padding: "8px 16px", fontSize: 13, cursor: carsLoading ? "not-allowed" : "pointer",
                      opacity: carsLoading ? 0.6 : 1,
                    }}
                  >
                    <RefreshCw size={14} style={{ animation: carsLoading ? "spin 1s linear infinite" : "none" }} />
                    Refresh
                  </button>
                </div>
              </div>

              {carsLoading ? (
                <div style={{ padding: "80px 0", textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading inventory…</div>
              ) : cars.length === 0 ? (
                <div style={{ padding: "80px 0", textAlign: "center", color: "rgba(255,255,255,0.32)" }}>No cars found.</div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
                  {cars.map(car => {
                    const busy       = updatingId === car.car_id;
                    const mainImage  = (Array.isArray(car.images) && car.images.length > 0)
                      ? resolveMediaUrl(car.images[0])
                      : resolveMediaUrl(car.image) || null;
                    const avail      = String(car.availability_status || "available").toLowerCase();
                    const availColor = avail === "available" ? "#43d17a" : avail === "rented" ? "#f59e0b" : avail === "sold" ? "#a78bfa" : "#60a5fa";

                    return (
                      <div
                        key={car.car_id}
                        style={{
                          background: "#141414", borderRadius: 16,
                          border: "1px solid rgba(255,255,255,0.07)",
                          overflow: "hidden", opacity: busy ? 0.5 : 1,
                          transition: "transform 0.15s, border-color 0.15s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(239,68,68,0.35)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.transform = "translateY(0)"; }}
                      >
                        {/* Photo */}
                        <div style={{ position: "relative", width: "100%", height: 170, background: "#1a1a1a", overflow: "hidden" }}>
                          {mainImage ? (
                            <img
                              src={mainImage}
                              alt={`${car.brand_name} ${car.model}`}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                              onError={e => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling.style.display = "flex"; }}
                            />
                          ) : null}
                          <div style={{
                            display: mainImage ? "none" : "flex",
                            width: "100%", height: "100%", alignItems: "center", justifyContent: "center",
                            flexDirection: "column", gap: 8, color: "rgba(255,255,255,0.2)",
                          }}>
                            <Car size={40} />
                            <span style={{ fontSize: 11 }}>No photo</span>
                          </div>
                          {/* Status badge */}
                          <span style={{
                            position: "absolute", top: 10, right: 10,
                            fontSize: 9, fontWeight: 700, letterSpacing: "0.07em",
                            color: availColor, background: `${availColor}25`,
                            border: `1px solid ${availColor}50`,
                            padding: "3px 8px", borderRadius: 20,
                            backdropFilter: "blur(6px)",
                          }}>{avail.toUpperCase()}</span>
                          {/* ID badge */}
                          <span style={{
                            position: "absolute", top: 10, left: 10,
                            fontSize: 10, fontWeight: 600,
                            color: "rgba(255,255,255,0.6)", background: "rgba(0,0,0,0.55)",
                            padding: "3px 8px", borderRadius: 20,
                            backdropFilter: "blur(6px)",
                          }}>#{car.car_id}</span>
                        </div>

                        {/* Info */}
                        <div style={{ padding: "14px 16px 12px" }}>
                          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {car.brand_name} {car.model}
                          </div>
                          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 12 }}>
                            {car.year}{car.color_name ? ` · ${car.color_name}` : ""}{car.transmission ? ` · ${car.transmission}` : ""}
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
                            <div style={{ background: "#1e1e1e", borderRadius: 8, padding: "8px 10px" }}>
                              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>PRICE</div>
                              <div style={{ fontSize: 14, fontWeight: 700 }}>{car.price ? `$${Number(car.price).toLocaleString()}` : "—"}</div>
                            </div>
                            <div style={{ background: "#1e1e1e", borderRadius: 8, padding: "8px 10px" }}>
                              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>MILEAGE</div>
                              <div style={{ fontSize: 14, fontWeight: 700 }}>{car.mileage ? `${Number(car.mileage).toLocaleString()} km` : "—"}</div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div style={{ display: "flex", gap: 8 }}>
                            <button
                              onClick={() => openEditCarModal(car)}
                              disabled={busy}
                              style={{
                                flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                                background: "rgba(96,165,250,0.1)", color: "#60a5fa",
                                border: "1px solid rgba(96,165,250,0.25)", borderRadius: 9,
                                padding: "8px 0", fontSize: 12, fontWeight: 600, cursor: "pointer",
                              }}
                            >
                              <Edit2 size={13} /> Edit
                            </button>
                            <button
                              onClick={() => deleteCar(car.car_id)}
                              disabled={busy}
                              style={{
                                flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                                background: "rgba(239,68,68,0.08)", color: "#ef4444",
                                border: "1px solid rgba(239,68,68,0.22)", borderRadius: 9,
                                padding: "8px 0", fontSize: 12, fontWeight: 600, cursor: "pointer",
                              }}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ══ INSURANCE TAB ══════════════════════════════════════════════════════ */}
          {activeTab === "insurance" && (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Insurance Requests</h2>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0 }}>{insuranceReqs.length} total requests</p>
                </div>
                <button
                  onClick={fetchInsurance}
                  disabled={insLoading}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 7,
                    background: "#ef4444", color: "#fff", border: "none",
                    borderRadius: 9, padding: "8px 16px", fontSize: 13, cursor: insLoading ? "not-allowed" : "pointer",
                    opacity: insLoading ? 0.6 : 1,
                  }}
                >
                  <RefreshCw size={14} style={{ animation: insLoading ? "spin 1s linear infinite" : "none" }} />
                  Refresh
                </button>
              </div>

              <div style={{ background: "#141414", borderRadius: 18, border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
                <div style={{
                  display: "grid", gridTemplateColumns: "70px 1fr 140px 140px 110px 220px 180px",
                  padding: "12px 24px", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#111",
                }}>
                  {["ID","CUSTOMER","TYPE","PLAN","STATUS","DOCUMENTS","ACTIONS"].map(col => (
                    <div key={col} style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.28)", letterSpacing: "0.07em" }}>{col}</div>
                  ))}
                </div>

                {insLoading ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading requests…</div>
                ) : insuranceReqs.length === 0 ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "rgba(255,255,255,0.32)" }}>No insurance requests found.</div>
                ) : insuranceReqs.map((req, idx) => {
                  const isEven  = idx % 2 === 0;
                  const busy    = insUpdatingId === req.request_id;
                  const status  = String(req.request_status || req.status || "pending").toLowerCase();
                  const statusColor = status === "approved" ? "#43d17a" : status === "rejected" ? "#ef4444" : "#f59e0b";
                  const documents = Array.isArray(req.documents) ? req.documents : [];
                  return (
                    <div
                      key={req.request_id}
                      style={{
                        display: "grid", gridTemplateColumns: "70px 1fr 140px 140px 110px 220px 180px",
                        padding: "14px 24px", gap: 12, alignItems: "center",
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                        background: isEven ? "transparent" : "rgba(255,255,255,0.012)",
                        opacity: busy ? 0.5 : 1,
                        transition: "background 0.13s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = isEven ? "transparent" : "rgba(255,255,255,0.012)"; }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.45)" }}>#{req.request_id}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{req.full_name || req.customer_name || `Customer #${req.customer_id}`}</div>
                        {(req.email || req.customer_email) && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>{req.email || req.customer_email}</div>}
                      </div>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{req.insurance_type || "—"}</div>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{req.coverage_details || req.plan_name || req.plan || "—"}</div>
                      <div>
                        <span style={{
                          fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
                          color: statusColor, background: `${statusColor}20`,
                          padding: "3px 8px", borderRadius: 6,
                        }}>{status.toUpperCase()}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        {documents.length === 0 ? (
                          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>No docs</span>
                        ) : (
                          documents.map((doc, docIdx) => {
                            const docUrl = toPublicDocumentUrl(doc.file_path);
                            const docLabel = doc.doc_type || `Document ${docIdx + 1}`;
                            if (!docUrl) {
                              return (
                                <span
                                  key={`${req.request_id}-doc-${doc.document_id || docIdx}`}
                                  style={{
                                    fontSize: 11,
                                    color: "rgba(255,255,255,0.55)",
                                    background: "rgba(255,255,255,0.08)",
                                    border: "1px solid rgba(255,255,255,0.14)",
                                    padding: "4px 8px",
                                    borderRadius: 999,
                                  }}
                                >
                                  {docLabel}
                                </span>
                              );
                            }

                            return (
                              <a
                                key={`${req.request_id}-doc-${doc.document_id || docIdx}`}
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: 11,
                                  color: "#fff",
                                  background: "rgba(239,68,68,0.14)",
                                  border: "1px solid rgba(239,68,68,0.38)",
                                  padding: "4px 8px",
                                  borderRadius: 999,
                                  textDecoration: "none",
                                }}
                                title={doc.file_path || docLabel}
                              >
                                {docLabel}
                              </a>
                            );
                          })
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        {status === "pending" ? (
                          <>
                            <button
                              onClick={() => updateInsurance(req.request_id, "approved")}
                              disabled={busy}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: 5,
                                background: "rgba(67,209,122,0.12)", color: "#43d17a",
                                border: "1px solid rgba(67,209,122,0.25)", borderRadius: 8,
                                padding: "5px 12px", fontSize: 12, cursor: "pointer",
                              }}
                            >
                              <Check size={11} /> Approve
                            </button>
                            <button
                              onClick={() => updateInsurance(req.request_id, "rejected")}
                              disabled={busy}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: 5,
                                background: "rgba(239,68,68,0.1)", color: "#ef4444",
                                border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8,
                                padding: "5px 12px", fontSize: 12, cursor: "pointer",
                              }}
                            >
                              <X size={11} /> Reject
                            </button>
                          </>
                        ) : (
                          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>No action needed</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ══ LOGS TAB ═══════════════════════════════════════════════════════════ */}
          {activeTab === "logs" && (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Activity Logs</h2>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0 }}>All staff actions recorded in real time</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Search logs…"
                    value={logSearch}
                    onChange={e => setLogSearch(e.target.value)}
                    style={{
                      background: "#1e1e1e", color: "#fff",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 9, padding: "8px 14px", fontSize: 13,
                      outline: "none", width: 200,
                    }}
                  />
                  <select
                    value={logFilter}
                    onChange={e => setLogFilter(e.target.value)}
                    style={{
                      background: "#1e1e1e", color: "#fff",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 9, padding: "8px 14px", fontSize: 13,
                      cursor: "pointer", outline: "none",
                    }}
                  >
                    <option value="all">All Events</option>
                    <option value="login">Login</option>
                    <option value="accepted">Accepted</option>
                    <option value="started">Started</option>
                    <option value="completed">Completed</option>
                    <option value="specialization">Specialization</option>
                  </select>
                  <button
                    onClick={fetchLogs}
                    disabled={logsLoading}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 7,
                      background: "#ef4444", color: "#fff", border: "none",
                      borderRadius: 9, padding: "8px 16px", fontSize: 13,
                      cursor: logsLoading ? "not-allowed" : "pointer",
                      opacity: logsLoading ? 0.6 : 1,
                    }}
                  >
                    <RefreshCw size={14} style={{ animation: logsLoading ? "spin 1s linear infinite" : "none" }} />
                    {logsLoading ? "Refreshing…" : "Refresh"}
                  </button>
                </div>
              </div>

              <div style={{ background: "#141414", borderRadius: 18, border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
                <div style={{
                  display: "grid", gridTemplateColumns: "80px 160px 1fr 190px",
                  padding: "12px 24px", gap: 16, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#111",
                }}>
                  {["LOG ID","STAFF","ACTIVITY","TIMESTAMP"].map(col => (
                    <div key={col} style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.28)", letterSpacing: "0.07em" }}>{col}</div>
                  ))}
                </div>

                {logsLoading ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading logs…</div>
                ) : logsError ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "#ef4444" }}>{logsError}</div>
                ) : filteredLogs.length === 0 ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "rgba(255,255,255,0.32)" }}>
                    {logs.length === 0 ? "No activity logs found." : "No logs match your search or filter."}
                  </div>
                ) : filteredLogs.map((log, idx) => {
                  const isEven = idx % 2 === 0;
                  const ts     = log.created_at ? new Date(log.created_at) : null;
                  const timeStr = ts && !isNaN(ts)
                    ? ts.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
                    : "—";
                  const act = String(log.activity || "").toLowerCase();
                  let dotColor = "#60a5fa";
                  if (act.includes("completed"))                             dotColor = "#43d17a";
                  else if (act.includes("accepted") || act.includes("scheduled")) dotColor = "#ef4444";
                  else if (act.includes("started")  || act.includes("in-progress")) dotColor = "#f59e0b";
                  else if (act.includes("specialization"))                   dotColor = "#a78bfa";
                  else if (act.includes("logged into"))                      dotColor = "#34d399";
                  return (
                    <div
                      key={log.log_id}
                      style={{
                        display: "grid", gridTemplateColumns: "80px 160px 1fr 190px",
                        padding: "14px 24px", gap: 16, alignItems: "center",
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                        background: isEven ? "transparent" : "rgba(255,255,255,0.012)",
                        transition: "background 0.13s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = isEven ? "transparent" : "rgba(255,255,255,0.012)"; }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.45)" }}>#{log.log_id}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
                          background: "linear-gradient(135deg,#ef4444,#dc2626)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 11, fontWeight: 700,
                        }}>{log.staff_name ? getInitials(log.staff_name) : <User size={12} />}</div>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>
                          {log.staff_name || <span style={{ color: "rgba(255,255,255,0.3)", fontWeight: 400 }}>System</span>}
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: dotColor, boxShadow: `0 0 6px ${dotColor}80` }} />
                        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.85)" }}>{log.activity}</span>
                      </div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.38)" }}>{timeStr}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

        </main>

        {/* Footer */}
        <footer style={{
          borderTop: "1px solid rgba(255,255,255,0.06)", padding: "18px 28px",
          background: "#111", display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 24, height: 24, background: "#ef4444", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Wrench size={12} color="#fff" />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700 }}>AutoFix</span>
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.28)" }}>Admin Panel</span>
          </div>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.22)" }}>© 2025 AutoFix. All rights reserved.</span>
        </footer>

      </div>

      {/* ═══ EDIT CAR MODAL ════════════════════════════════════════════════════════ */}
      {showEditCarModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 500,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowEditCarModal(false); }}
        >
          <div style={{
            background: "#141414", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 20, padding: 28, width: 520, maxWidth: "90vw", maxHeight: "85vh",
            overflowY: "auto",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>Edit Car #{editingCarId}</h3>
              <button onClick={() => setShowEditCarModal(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                { key: "model",   label: "Model",     type: "text"   },
                { key: "year",    label: "Year",      type: "number" },
                { key: "price",   label: "Price ($)", type: "number" },
                { key: "mileage", label: "Mileage",   type: "number" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>{label}</label>
                  <input
                    type={type}
                    value={carForm[key] ?? ""}
                    onChange={e => setCarForm(prev => ({ ...prev, [key]: e.target.value }))}
                    style={{
                      width: "100%", background: "#1e1e1e", color: "#fff",
                      border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9,
                      padding: "8px 12px", fontSize: 13, outline: "none", boxSizing: "border-box",
                    }}
                  />
                </div>
              ))}

              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Brand</label>
                <select
                  value={carForm.brand_id ?? ""}
                  onChange={e => setCarForm(prev => ({ ...prev, brand_id: e.target.value }))}
                  style={{
                    width: "100%", background: "#1e1e1e", color: "#fff",
                    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9,
                    padding: "8px 12px", fontSize: 13, outline: "none",
                  }}
                >
                  <option value="">Select brand</option>
                  {brands.map(b => <option key={b.brand_id} value={b.brand_id}>{b.brand_name || b.name}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Color</label>
                <select
                  value={carForm.color_id ?? ""}
                  onChange={e => setCarForm(prev => ({ ...prev, color_id: e.target.value }))}
                  style={{
                    width: "100%", background: "#1e1e1e", color: "#fff",
                    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9,
                    padding: "8px 12px", fontSize: 13, outline: "none",
                  }}
                >
                  <option value="">Select color</option>
                  {colors.map(c => <option key={c.color_id} value={c.color_id}>{c.color_name || c.name}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Status</label>
                <select
                  value={carForm.availability_status ?? "available"}
                  onChange={e => setCarForm(prev => ({ ...prev, availability_status: e.target.value }))}
                  style={{
                    width: "100%", background: "#1e1e1e", color: "#fff",
                    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9,
                    padding: "8px 12px", fontSize: 13, outline: "none",
                  }}
                >
                  <option value="available">Available</option>
                  <option value="rented">Rented</option>
                  <option value="sold">Sold</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Description</label>
              <textarea
                value={carForm.description ?? ""}
                onChange={e => setCarForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                style={{
                  width: "100%", background: "#1e1e1e", color: "#fff",
                  border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9,
                  padding: "8px 12px", fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowEditCarModal(false)}
                style={{
                  background: "transparent", color: "rgba(255,255,255,0.6)",
                  border: "1px solid rgba(255,255,255,0.12)", borderRadius: 9,
                  padding: "9px 20px", fontSize: 13, cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={submitCarForm}
                disabled={!!updatingId}
                style={{
                  background: "#ef4444", color: "#fff", border: "none",
                  borderRadius: 9, padding: "9px 20px", fontSize: 13, fontWeight: 600,
                  cursor: updatingId ? "not-allowed" : "pointer",
                  opacity: updatingId ? 0.6 : 1,
                }}
              >
                {updatingId ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ ADD CAR MODAL ═════════════════════════════════════════════════════════ */}
      {showAddCarModal && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 500,
            display: "flex", alignItems: "center", justifyContent: "center",
            overflowY: "auto", padding: "24px 0",
          }}
          onClick={e => { if (e.target === e.currentTarget) setShowAddCarModal(false); }}
        >
          <div style={{
            background: "#141414", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 20, padding: 28, width: 600, maxWidth: "92vw",
          }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Add New Car</h3>
              <button onClick={() => setShowAddCarModal(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {/* ── Main image ─────────────────────────────────────────────────── */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", display: "block", marginBottom: 8, fontWeight: 600 }}>
                MAIN PHOTO <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <div
                style={{
                  position: "relative", width: "100%", height: 200, borderRadius: 12, overflow: "hidden",
                  background: "#1a1a1a", border: `2px dashed ${mainImagePreview ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.12)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                }}
                onClick={() => document.getElementById("main-image-input").click()}
              >
                {mainImagePreview ? (
                  <img src={mainImagePreview} alt="main" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ textAlign: "center", color: "rgba(255,255,255,0.3)" }}>
                    <Car size={36} style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: 13 }}>Click to upload main photo</div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>JPG, PNG, WEBP — max 8 MB</div>
                  </div>
                )}
                {mainImagePreview && (
                  <button
                    onClick={e => { e.stopPropagation(); setMainImageFile(null); setMainImagePreview(null); }}
                    style={{
                      position: "absolute", top: 8, right: 8,
                      background: "rgba(0,0,0,0.65)", border: "none", color: "#fff",
                      borderRadius: "50%", width: 28, height: 28, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  ><X size={14} /></button>
                )}
              </div>
              <input id="main-image-input" type="file" accept="image/*" style={{ display: "none" }} onChange={handleMainImageChange} />
            </div>

            {/* ── Extra images ────────────────────────────────────────────────── */}
            <div style={{ marginBottom: 22 }}>
              <label style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", display: "block", marginBottom: 8, fontWeight: 600 }}>
                EXTRA PHOTOS <span style={{ color: "rgba(255,255,255,0.28)", fontWeight: 400 }}>(up to 4, optional)</span>
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                {[0, 1, 2, 3].map(idx => {
                  const extraImage = extraImages[idx];
                  const preview = extraImage?.preview;
                  return (
                    <div
                      key={idx}
                      style={{
                        position: "relative", height: 90, borderRadius: 10, overflow: "hidden",
                        background: "#1a1a1a",
                        border: `2px dashed ${preview ? "rgba(239,68,68,0.35)" : "rgba(255,255,255,0.08)"}`,
                        display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                      }}
                      onClick={() => !preview && document.getElementById("extra-images-input").click()}
                    >
                      {preview ? (
                        <>
                          <img src={preview} alt={`extra-${idx}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          <button
                            onClick={e => { e.stopPropagation(); removeExtraImage(idx); }}
                            style={{
                              position: "absolute", top: 4, right: 4,
                              background: "rgba(0,0,0,0.65)", border: "none", color: "#fff",
                              borderRadius: "50%", width: 22, height: 22, cursor: "pointer",
                              display: "flex", alignItems: "center", justifyContent: "center",
                            }}
                          ><X size={11} /></button>
                        </>
                      ) : (
                        <div style={{ color: "rgba(255,255,255,0.2)", fontSize: 22, lineHeight: 1 }}>+</div>
                      )}
                    </div>
                  );
                })}
              </div>
              <input
                id="extra-images-input" type="file" accept="image/*" multiple style={{ display: "none" }}
                onChange={handleExtraImagesChange}
              />
            </div>

            {/* ── Fields grid ────────────────────────────────────────────────── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              {/* Model */}
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Model <span style={{ color: "#ef4444" }}>*</span></label>
                <input
                  type="text"
                  value={addCarForm.model}
                  onChange={e => setAddCarForm(p => ({ ...p, model: e.target.value }))}
                  placeholder="e.g. Corolla Sedan 2024"
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                />
              </div>

              {/* Brand */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Brand</label>
                <select
                  value={addCarForm.brand_id}
                  onChange={e => setAddCarForm(p => ({ ...p, brand_id: e.target.value }))}
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none" }}
                >
                  <option value="">Select brand</option>
                  {brands.map(b => <option key={b.brand_id} value={b.brand_id}>{b.brand_name}</option>)}
                </select>
              </div>

              {/* Color */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Color</label>
                <select
                  value={addCarForm.color_id}
                  onChange={e => setAddCarForm(p => ({ ...p, color_id: e.target.value }))}
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none" }}
                >
                  <option value="">Select color</option>
                  {colors.map(c => <option key={c.color_id} value={c.color_id}>{c.color_name}</option>)}
                </select>
              </div>

              {/* Year */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Year</label>
                <input type="number" value={addCarForm.year} onChange={e => setAddCarForm(p => ({ ...p, year: e.target.value }))} placeholder="2024"
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>

              {/* Price */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Price ($) <span style={{ color: "#ef4444" }}>*</span></label>
                <input type="number" value={addCarForm.price} onChange={e => setAddCarForm(p => ({ ...p, price: e.target.value }))} placeholder="35000"
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>

              {/* Mileage */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Mileage (km)</label>
                <input type="number" value={addCarForm.mileage} onChange={e => setAddCarForm(p => ({ ...p, mileage: e.target.value }))} placeholder="0"
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>

              {/* Seats */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Seats</label>
                <input type="number" value={addCarForm.seats} onChange={e => setAddCarForm(p => ({ ...p, seats: e.target.value }))} placeholder="5"
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>

              {/* Transmission */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Transmission</label>
                <select value={addCarForm.transmission} onChange={e => setAddCarForm(p => ({ ...p, transmission: e.target.value }))}
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none" }}>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                  <option value="Semi-Automatic">Semi-Automatic</option>
                </select>
              </div>

              {/* Fuel Type */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Fuel Type</label>
                <select value={addCarForm.fuel_type} onChange={e => setAddCarForm(p => ({ ...p, fuel_type: e.target.value }))}
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none" }}>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Status</label>
                <select value={addCarForm.availability_status} onChange={e => setAddCarForm(p => ({ ...p, availability_status: e.target.value }))}
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none" }}>
                  <option value="available">Available</option>
                  <option value="rented">Rented</option>
                  <option value="sold">Sold</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>

              {/* Description */}
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", display: "block", marginBottom: 5 }}>Description</label>
                <textarea
                  value={addCarForm.description}
                  onChange={e => setAddCarForm(p => ({ ...p, description: e.target.value }))}
                  rows={3} placeholder="Short description…"
                  style={{ width: "100%", background: "#1e1e1e", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box" }}
                />
              </div>
            </div>

            {/* Footer buttons */}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowAddCarModal(false)}
                style={{ background: "transparent", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 9, padding: "9px 20px", fontSize: 13, cursor: "pointer" }}
              >Cancel</button>
              <button
                onClick={submitAddCar}
                disabled={addingCar}
                style={{
                  background: "#ef4444", color: "#fff", border: "none",
                  borderRadius: 9, padding: "9px 24px", fontSize: 13, fontWeight: 700,
                  cursor: addingCar ? "not-allowed" : "pointer",
                  opacity: addingCar ? 0.6 : 1,
                }}
              >{addingCar ? "Creating…" : "Create Car"}</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
