import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Wrench, Calendar, Users, Car, Star, Bell, User, LogOut,
  ClipboardList, CheckCircle2, Clock, AlertCircle, ArrowRight, Trophy, ChevronDown, Phone,
  PlayCircle, ScrollText, RefreshCw,
} from "lucide-react";

const API_BASE = "http://localhost:5000";

// ── helpers ───────────────────────────────────────────────────────────────────

function getStatusConfig(status) {
  const s = String(status || "pending").toLowerCase().replace("_", "-");
  const map = {
    completed: { color: "#43d17a", bg: "rgba(67,209,122,0.15)",  label: "COMPLETED" },
    accepted:  { color: "#60a5fa", bg: "rgba(96,165,250,0.15)",  label: "ACCEPTED"  },
    rejected:  { color: "#f87171", bg: "rgba(248,113,113,0.15)", label: "REJECTED"  },
    pending:   { color: "#facc15", bg: "rgba(250,204,21,0.15)",  label: "PENDING"   },
  };
  return map[s] ?? map.pending;
}

function getInitials(name) {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
}

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const NAV_ITEMS = [
  { id: "services", icon: ClipboardList, label: "Service Requests" },
  { id: "logs",     icon: ScrollText,    label: "Activity Logs"    },
];

// ── component ─────────────────────────────────────────────────────────────────

export default function StaffDashboardPage() {
  const navigate = useNavigate();

  const [staffUser,    setStaffUser]    = useState(null);
  const [staffProfile, setStaffProfile] = useState(null);
  const [services,     setServices]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [updatingId,   setUpdatingId]   = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [noteModal,    setNoteModal]    = useState(null); // {serviceId, nextStatus, actionLabel}
  const [noteText,     setNoteText]     = useState("");
  const [serviceActionError, setServiceActionError] = useState("");
  const [specializations, setSpecializations] = useState([]);
  const [savingSpecId,    setSavingSpecId]    = useState(null); // booking_id being saved

  // ── Activity Logs state ───────────────────────────────────────────────────────
  const [activeSection, setActiveSection] = useState("services");
  const [logs,          setLogs]          = useState([]);
  const [logsLoading,   setLogsLoading]   = useState(false);
  const [logsError,     setLogsError]     = useState("");
  const [logSearch,     setLogSearch]     = useState("");
  const [logFilter,     setLogFilter]     = useState("all");

  // ── auth guard ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const raw  = localStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;
    if (!user || String(user.role || "").toLowerCase() !== "staff") {
      navigate("/");
      return;
    }
    setStaffUser(user);
  }, [navigate]);

  // ── fetch services ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!staffUser?.id) return;
    const load = async () => {
      try {
        setError("");
        const res  = await fetch(`${API_BASE}/api/staff/services/${staffUser.id}`);
        const data = await res.json();
        if (!res.ok || !data?.success) throw new Error(data?.message || "Failed to load services.");
        setServices(Array.isArray(data.services) ? data.services : []);
        if (data.staff) setStaffProfile(data.staff);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [staffUser]);

  // ── fetch specializations ─────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API_BASE}/api/specializations`)
      .then(r => r.json())
      .then(d => { if (d.success) setSpecializations(d.specializations || []); })
      .catch(() => {});
  }, []);

  // ── save specialization ───────────────────────────────────────────────────────
  const saveSpecialization = async (bookingId, specializationId) => {
    setSavingSpecId(bookingId);
    try {
      const res  = await fetch(`${API_BASE}/api/service-bookings/${bookingId}/specialization`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ specialization_id: specializationId || null, staff_id: staffUser?.id ?? null }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to save.");
      setServices(prev => prev.map(s =>
        s.service_id === bookingId
          ? { ...s,
              specialization_id:   specializationId || null,
              specialization_name: specializations.find(sp => sp.specialization_id === Number(specializationId))?.specialization_name || null }
          : s
      ));
    } catch (e) {
      alert(e.message);
    } finally {
      setSavingSpecId(null);
    }
  };

  // ── stats ────────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const n = s => String(s || "").toLowerCase().replace("_", "-");
    return {
      total:      services.length,
      pending:    services.filter(s => n(s.status) === "pending").length,
      accepted:   services.filter(s => n(s.status) === "accepted").length,
      completed:  services.filter(s => n(s.status) === "completed").length,
      rejected:   services.filter(s => n(s.status) === "rejected").length,
    };
  }, [services]);

  // ── filtered rows ─────────────────────────────────────────────────────────────
  const rows = useMemo(() => {
    if (statusFilter === "all") return services;
    return services.filter(s =>
      String(s.status || "").toLowerCase().replace("_", "-") === statusFilter
    );
  }, [services, statusFilter]);

  // ── status update ─────────────────────────────────────────────────────────────
  const openNoteModal = (serviceId, nextStatus, actionLabel, requireNote = false) => {
    const targetService = services.find(s => s.service_id === serviceId);
    const hasSpecialization = String(targetService?.specialization_id || "").trim() !== "";

    if (!hasSpecialization) {
      setServiceActionError("Please select a specialization before updating the service status.");
      return;
    }

    setServiceActionError("");
    setNoteText("");
    setNoteModal({ serviceId, nextStatus, actionLabel, requireNote });
  };

  const submitStatusUpdate = async () => {
    if (!noteModal || !staffUser?.id) return;
    const { serviceId, nextStatus, requireNote } = noteModal;
    const targetService = services.find(s => s.service_id === serviceId);
    const hasSpecialization = String(targetService?.specialization_id || "").trim() !== "";

    if (!hasSpecialization) {
      setServiceActionError("Please select a specialization before updating the service status.");
      setNoteModal(null);
      return;
    }

    setServiceActionError("");
    if (requireNote && !noteText.trim()) {
      alert("A rejection note is required.");
      return;
    }
    try {
      setUpdatingId(serviceId);
      setNoteModal(null);
      const res  = await fetch(`${API_BASE}/api/staff/services/${serviceId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, staff_id: staffUser.id, note: noteText }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || "Update failed.");
      setServices(prev => prev.map(s =>
        s.service_id === serviceId
          ? { ...s, status: data.status, staff_id: data.staff_id ?? s.staff_id }
          : s
      ));
    } catch (e) {
      alert(e.message);
    } finally {
      setUpdatingId(null);
      setNoteText("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // ── fetch logs ─────────────────────────────────────────────────────────────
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

  // auto-fetch logs when switching to logs tab
  useEffect(() => {
    if (activeSection === "logs" && staffUser?.id) fetchLogs();
  }, [activeSection, staffUser]);

  const displayName        = staffUser?.full_name || staffProfile?.full_name || "Staff";
  const firstName          = displayName.split(" ")[0];
  const specializationName = staffProfile?.specialization_name || services[0]?.specialization_name || "—";
  const notifCount         = stats.pending;

  // ── render ────────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "Inter, sans-serif" }}>

      {/* ═══ SIDEBAR ════════════════════════════════════════════════════════════ */}
      <aside style={{
        width: 230, position: "fixed", inset: "0 auto 0 0",
        background: "#111", borderRight: "1px solid rgba(255,255,255,0.07)",
        display: "flex", flexDirection: "column", zIndex: 200,
      }}>
        {/* Logo */}
        <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Wrench size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.05em" }}>
                <span style={{ color: "#fff" }}>AUTO</span><span style={{ color: "#ef4444" }}>FIX</span>
              </div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em" }}>CAR SERVICE EXPERTS</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "14px 10px", overflowY: "auto" }}>
          {NAV_ITEMS.map(({ id, icon: Icon, label }) => {
            const isActive = activeSection === id;
            return (
              <div
                key={id}
                onClick={() => setActiveSection(id)}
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

        {/* Decorative card */}
        <div style={{
          margin: "0 10px 10px", borderRadius: 14, overflow: "hidden", height: 130,
          background: "linear-gradient(145deg,#1c0707,#2a0d0d)", position: "relative",
          border: "1px solid rgba(239,68,68,0.18)",
        }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(239,68,68,0.35),transparent)" }} />
          <div style={{ position: "absolute", bottom: 14, left: 14 }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", marginBottom: 3 }}>AutoFix Pro</div>
            <div style={{ fontSize: 12, fontWeight: 700 }}>Certified Technician</div>
          </div>
        </div>

        {/* Logout */}
        <div style={{ padding: "10px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <button onClick={handleLogout} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer",
            background: "transparent", color: "rgba(255,255,255,0.4)", fontSize: 13,
          }}>
            <LogOut size={15} /><span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ═══ MAIN ════════════════════════════════════════════════════════════════ */}
      <div style={{ marginLeft: 230, flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* Top header */}
        <header style={{
          position: "sticky", top: 0, zIndex: 100,
          background: "#111", borderBottom: "1px solid rgba(255,255,255,0.07)",
          height: 64, padding: "0 28px", display: "flex", alignItems: "center",
          justifyContent: "space-between",
        }}>
          <h1 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
            {activeSection === "logs" ? "Activity Logs" : "Staff Dashboard"}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ position: "relative", cursor: "pointer" }}>
              <Bell size={20} color="rgba(255,255,255,0.55)" />
              {notifCount > 0 && (
                <span style={{
                  position: "absolute", top: -5, right: -5,
                  background: "#ef4444", borderRadius: "50%",
                  width: 16, height: 16, fontSize: 9, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>{notifCount}</span>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 9, cursor: "pointer" }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "linear-gradient(135deg,#ef4444,#dc2626)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700, flexShrink: 0,
              }}>{getInitials(displayName)}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.38)" }}>{specializationName}</div>
              </div>
              <ChevronDown size={14} color="rgba(255,255,255,0.3)" />
            </div>
          </div>
        </header>

        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

        <main style={{ padding: "28px", flex: 1 }}>

          {activeSection === "logs" ? (
            /* ══════════════ ACTIVITY LOGS VIEW ══════════════════════════════ */
            <>
              {/* Logs header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Activity Logs</h2>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0 }}>All staff actions recorded in real time</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {/* Search */}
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
                  {/* Filter */}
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
                  {/* Refresh */}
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

              {/* Logs table */}
              <div style={{ background: "#141414", borderRadius: 18, border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
                {/* Column headers */}
                <div style={{
                  display: "grid", gridTemplateColumns: "80px 70px 200px 1fr 170px",
                  padding: "12px 24px", gap: 16, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#111",
                }}>
                  {["LOG ID","STAFF ID","STAFF NAME","ACTIVITY","TIMESTAMP"].map(col => (
                    <div key={col} style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.28)", letterSpacing: "0.07em" }}>{col}</div>
                  ))}
                </div>

                {logsLoading ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading logs…</div>
                ) : logsError ? (
                  <div style={{ padding: "56px 24px", textAlign: "center", color: "#ef4444" }}>{logsError}</div>
                ) : (() => {
                  const filtered = logs.filter(log => {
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
                  if (filtered.length === 0) return (
                    <div style={{ padding: "56px 24px", textAlign: "center", color: "rgba(255,255,255,0.32)" }}>
                      {logs.length === 0 ? "No activity logs found. Actions will appear here automatically." : "No logs match your search or filter."}
                    </div>
                  );
                  return filtered.map((log, idx) => {
                    const isEven = idx % 2 === 0;
                    const ts = log.created_at ? new Date(log.created_at) : null;
                    const timeStr = ts && !isNaN(ts)
                      ? ts.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
                      : "—";
                    const act = String(log.activity || "").toLowerCase();
                    let dotColor = "#60a5fa";
                    if (act.includes("completed"))                            dotColor = "#43d17a";
                    else if (act.includes("accepted") || act.includes("scheduled")) dotColor = "#ef4444";
                    else if (act.includes("started")  || act.includes("in-progress")) dotColor = "#f59e0b";
                    else if (act.includes("specialization"))                  dotColor = "#a78bfa";
                    else if (act.includes("logged into"))                     dotColor = "#34d399";
                    return (
                      <div
                        key={log.log_id}
                        style={{
                          display: "grid", gridTemplateColumns: "80px 70px 200px 1fr 170px",
                          padding: "14px 24px", gap: 16, alignItems: "center",
                          borderBottom: "1px solid rgba(255,255,255,0.04)",
                          background: isEven ? "transparent" : "rgba(255,255,255,0.012)",
                          transition: "background 0.13s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = isEven ? "transparent" : "rgba(255,255,255,0.012)"; }}
                      >
                        <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.45)" }}>#{log.log_id}</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
                          {log.staff_id ? `#${log.staff_id}` : <span style={{ color: "rgba(255,255,255,0.2)" }}>—</span>}
                        </div>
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
                  });
                })()}
              </div>
            </>
          ) : (
            /* ══════════════ SERVICE REQUESTS VIEW ═══════════════════════════ */
            <>

          {/* Hero banner */}
          <div style={{
            borderRadius: 18, marginBottom: 24, padding: "30px 36px",
            background: "linear-gradient(135deg,#1b0606 0%,#1e0c0c 55%,#141414 100%)",
            border: "1px solid rgba(239,68,68,0.14)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            overflow: "hidden", position: "relative", minHeight: 175,
          }}>
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 65% 50%,rgba(239,68,68,0.07),transparent 58%)" }} />
            <div style={{ position: "relative" }}>
              <p style={{ margin: "0 0 4px", fontSize: 13, color: "rgba(255,255,255,0.45)" }}>Welcome back,</p>
              <h2 style={{ margin: "0 0 10px", fontSize: 36, fontWeight: 800, color: "#ef4444" }}>{firstName}!</h2>
              <p style={{ margin: "0 0 20px", fontSize: 13, color: "rgba(255,255,255,0.43)", maxWidth: 340 }}>
                Here's what's happening with your assigned services today.
              </p>
              <button style={{
                background: "#ef4444", color: "#fff", border: "none", borderRadius: 9,
                padding: "9px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer",
                display: "inline-flex", alignItems: "center", gap: 8,
              }}>
                View My Services <ArrowRight size={14} />
              </button>
            </div>
            <div style={{
              width: 240, height: 140, borderRadius: 14, flexShrink: 0,
              background: "linear-gradient(135deg,#200909,#1a0808)",
              border: "1px solid rgba(239,68,68,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Car size={75} color="rgba(239,68,68,0.2)" />
            </div>
          </div>

          {/* Stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
            {[
              { label: "Total Services", value: stats.total,     icon: ClipboardList, color: "#ef4444", bg: "rgba(239,68,68,0.12)",   sub: "All service requests"  },
              { label: "Accepted",       value: stats.accepted,   icon: CheckCircle2,  color: "#60a5fa", bg: "rgba(96,165,250,0.12)",  sub: "Accepted by staff"     },
              { label: "Completed",      value: stats.completed,  icon: Trophy,        color: "#43d17a", bg: "rgba(67,209,122,0.12)", sub: "Completed services"    },
              { label: "Pending",        value: stats.pending,    icon: AlertCircle,   color: "#facc15", bg: "rgba(250,204,21,0.12)",  sub: "Awaiting response"     },
            ].map(({ label, value, icon: Icon, color, bg, sub }) => (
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
                  <p style={{ fontSize: 28, fontWeight: 800, margin: "0 0 1px" }}>{value}</p>
                  <p style={{ fontSize: 10, color: "rgba(255,255,255,0.28)", margin: 0 }}>{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Services table */}
          {serviceActionError ? (
            <div style={{
              marginBottom: 14,
              padding: "12px 14px",
              borderRadius: 10,
              background: "rgba(248,113,113,0.12)",
              border: "1px solid rgba(248,113,113,0.24)",
              color: "#f87171",
              fontSize: 13,
              fontWeight: 600,
            }}>
              {serviceActionError}
            </div>
          ) : null}
          <div style={{
            background: "#141414", borderRadius: 18,
            border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden", marginBottom: 24,
          }}>
            {/* Toolbar */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "20px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)",
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>All Service Requests</h3>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{
                  background: "#1e1e1e", color: "#fff",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 9, padding: "7px 14px", fontSize: 13, cursor: "pointer", outline: "none",
                }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Column headers */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "90px 1.3fr 1fr 1.1fr 1fr 125px 110px 165px",
              padding: "11px 24px", gap: 16,
              borderBottom: "1px solid rgba(255,255,255,0.05)",
            }}>
              {["SERVICE ID","CUSTOMER","CAR","SERVICE TYPE","SPECIALIZATION","DATE & TIME","STATUS","ACTION"].map(col => (
                <div key={col} style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.28)", letterSpacing: "0.07em" }}>{col}</div>
              ))}
            </div>

            {/* Rows */}
            {loading ? (
              <div style={{ padding: "48px 24px", textAlign: "center", color: "rgba(255,255,255,0.4)" }}>Loading services…</div>
            ) : error ? (
              <div style={{ padding: "48px 24px", textAlign: "center", color: "#ef4444" }}>{error}</div>
            ) : rows.length === 0 ? (
              <div style={{ padding: "48px 24px", textAlign: "center", color: "rgba(255,255,255,0.32)" }}>No services found.</div>
            ) : rows.map(svc => {
              const cfg        = getStatusConfig(svc.status);
              const normStatus = String(svc.status || "").toLowerCase().replace("_", "-");
              const busy       = updatingId === svc.service_id;
              const carLabel   = [svc.brand_name || svc.external_brand, svc.model || svc.external_model].filter(Boolean).join(" ") || "Vehicle";

              return (
                <div
                  key={svc.service_id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "90px 1.3fr 1fr 1.1fr 1fr 125px 110px 165px",
                    padding: "15px 24px", gap: 16, alignItems: "center",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    transition: "background 0.13s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.025)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                >
                  {/* Service ID */}
                  <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.55)" }}>
                    #SRV-{svc.service_id}
                  </div>

                  {/* Customer */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                      background: "linear-gradient(135deg,#374151,#1f2937)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 700,
                    }}>{getInitials(svc.customer_name)}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {svc.customer_name || "Unknown"}
                      </div>
                      {svc.customer_phone && (
                        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", display: "flex", alignItems: "center", gap: 3, marginTop: 2 }}>
                          <Phone size={9} />{svc.customer_phone}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Car */}
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                      background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.18)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Car size={14} color="#ef4444" />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{carLabel}</div>
                      {(svc.year || svc.external_year) && (
                        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 1 }}>
                          {svc.year || svc.external_year}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Service Type */}
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                      background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.18)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Wrench size={14} color="#ef4444" />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{svc.service_type || "Service"}</div>
                    </div>
                  </div>

                  {/* Specialization dropdown */}
                  <div>
                    <select
                      value={svc.specialization_id || ""}
                      disabled={savingSpecId === svc.service_id}
                      onChange={e => saveSpecialization(svc.service_id, e.target.value)}
                      style={{
                        background: "#1a1a1a",
                        border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: 7,
                        color: svc.specialization_id ? "#fff" : "rgba(255,255,255,0.35)",
                        fontSize: 12,
                        padding: "6px 10px",
                        cursor: savingSpecId === svc.service_id ? "not-allowed" : "pointer",
                        width: "100%",
                        outline: "none",
                        opacity: savingSpecId === svc.service_id ? 0.5 : 1,
                      }}
                    >
                      <option value="">— None —</option>
                      {specializations.map(sp => (
                        <option key={sp.specialization_id} value={sp.specialization_id}>
                          {sp.specialization_name}
                        </option>
                      ))}
                    </select>
                    {!String(svc.specialization_id || "").trim() ? (
                      <div style={{ marginTop: 6, color: "#facc15", fontSize: 11, lineHeight: 1.4 }}>
                        Please select a specialization before updating the service status.
                      </div>
                    ) : null}
                  </div>

                  {/* Date & Time */}
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{formatDate(svc.booking_date || svc.service_date)}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 1 }}>{svc.booking_time || "—"}</div>
                  </div>

                  {/* Status badge */}
                  <div>
                    <span style={{
                      display: "inline-block", padding: "4px 10px", borderRadius: 7,
                      background: cfg.bg, color: cfg.color,
                      fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
                    }}>{cfg.label}</span>
                  </div>

                  {/* Action */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {normStatus === "completed" || normStatus === "rejected" ? (
                      <span style={{
                        display: "inline-block", padding: "4px 10px", borderRadius: 7,
                        background: normStatus === "rejected" ? "rgba(248,113,113,0.12)" : "rgba(67,209,122,0.12)",
                        color: normStatus === "rejected" ? "#f87171" : "#43d17a",
                        fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                      }}>{normStatus}</span>
                    ) : normStatus === "accepted" ? (
                      /* Accepted — can mark completed or reject */
                      <>
                        <button
                          disabled={busy || !String(svc.specialization_id || "").trim()}
                          onClick={() => openNoteModal(svc.service_id, "completed", "Complete")}
                          style={{
                            background: "transparent", color: "#fff",
                            border: "1px solid rgba(255,255,255,0.18)", borderRadius: 8,
                            padding: "6px 13px", fontSize: 12, cursor: "pointer",
                            display: "inline-flex", alignItems: "center", gap: 6,
                            opacity: busy || !String(svc.specialization_id || "").trim() ? 0.5 : 1,
                          }}>
                          <CheckCircle2 size={12} />{busy ? "…" : "Mark Completed"}
                        </button>
                        <button
                          disabled={busy || !String(svc.specialization_id || "").trim()}
                          onClick={() => openNoteModal(svc.service_id, "rejected", "Reject", true)}
                          style={{
                            background: "transparent", color: "#f87171",
                            border: "1px solid rgba(248,113,113,0.35)", borderRadius: 8,
                            padding: "6px 13px", fontSize: 12, cursor: "pointer",
                            display: "inline-flex", alignItems: "center", gap: 6,
                            opacity: busy || !String(svc.specialization_id || "").trim() ? 0.5 : 1,
                          }}>
                          <AlertCircle size={12} />{busy ? "…" : "Reject"}
                        </button>
                      </>
                    ) : (
                      /* Pending — Accept or Reject */
                      <>
                        <button
                          disabled={busy || !String(svc.specialization_id || "").trim()}
                          onClick={() => openNoteModal(svc.service_id, "accepted", "Accept")}
                          style={{
                            background: "#22c55e", color: "#fff", border: "none", borderRadius: 8,
                            padding: "6px 13px", fontSize: 12, cursor: "pointer",
                            display: "inline-flex", alignItems: "center", gap: 6,
                            opacity: busy || !String(svc.specialization_id || "").trim() ? 0.5 : 1,
                          }}>
                          <CheckCircle2 size={12} />{busy ? "…" : "Accept"}
                        </button>
                        <button
                          disabled={busy || !String(svc.specialization_id || "").trim()}
                          onClick={() => openNoteModal(svc.service_id, "rejected", "Reject", true)}
                          style={{
                            background: "transparent", color: "#f87171",
                            border: "1px solid rgba(248,113,113,0.35)", borderRadius: 8,
                            padding: "6px 13px", fontSize: 12, cursor: "pointer",
                            display: "inline-flex", alignItems: "center", gap: 6,
                            opacity: busy || !String(svc.specialization_id || "").trim() ? 0.5 : 1,
                          }}>
                          <AlertCircle size={12} />{busy ? "…" : "Reject"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {/* View all footer */}
            {!loading && rows.length > 0 && (
              <div style={{ padding: "14px 24px", textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <button style={{
                  background: "transparent", border: "none", color: "#ef4444",
                  fontSize: 13, fontWeight: 600, cursor: "pointer",
                  display: "inline-flex", alignItems: "center", gap: 6,
                }}>
                  View All Services <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Bottom 3 cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>

            {/* Today's Schedule */}
            <div style={{
              borderRadius: 16, padding: 24,
              background: "linear-gradient(135deg,#1b0505 0%,#141414 100%)",
              border: "1px solid rgba(239,68,68,0.14)",
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(239,68,68,0.13)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <Calendar size={20} color="#ef4444" />
              </div>
              <p style={{ fontSize: 15, fontWeight: 700, margin: "0 0 3px" }}>Today's Schedule</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 10px" }}>
                {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
              <p style={{ fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>{stats.pending} Services</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 14px" }}>View your full schedule</p>
              <button style={{ background: "none", border: "none", color: "#ef4444", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}>
                View schedule <ArrowRight size={12} />
              </button>
            </div>

            {/* Specialization */}
            <div style={{ borderRadius: 16, padding: 24, background: "#141414", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(239,68,68,0.13)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <Wrench size={20} color="#ef4444" />
              </div>
              <p style={{ fontSize: 15, fontWeight: 700, margin: "0 0 3px" }}>Specialization</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 10px" }}>Your Expertise</p>
              <p style={{ fontSize: 16, fontWeight: 700, color: "#ef4444", margin: "0 0 4px" }}>{specializationName}</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 14px" }}>View specialization details</p>
              <button style={{ background: "none", border: "none", color: "#ef4444", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}>
                View details <ArrowRight size={12} />
              </button>
            </div>

            {/* Performance */}
            <div style={{ borderRadius: 16, padding: 24, background: "#141414", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(239,68,68,0.13)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <Trophy size={20} color="#ef4444" />
              </div>
              <p style={{ fontSize: 15, fontWeight: 700, margin: "0 0 3px" }}>Performance</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 10px" }}>This Month</p>
              <p style={{ fontSize: 30, fontWeight: 800, margin: "0 0 4px" }}>
                {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
              </p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 14px" }}>Service completion rate</p>
              <button style={{ background: "none", border: "none", color: "#ef4444", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}>
                View details <ArrowRight size={12} />
              </button>
            </div>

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
            <span style={{ fontSize: 12, fontWeight: 800 }}>
              <span style={{ color: "#fff" }}>AUTO</span><span style={{ color: "#ef4444" }}>FIX</span>
            </span>
          </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", margin: 0 }}>© 2025 AutoFix. All Rights Reserved.</p>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", display: "flex", alignItems: "center", gap: 5 }}>
            Need Help?&nbsp;<span style={{ color: "#ef4444", fontWeight: 600, cursor: "pointer" }}>Contact Support</span>
          </div>
        </footer>
      </div>

      {/* ═══ NOTE MODAL ══════════════════════════════════════════════════════════ */}
      {noteModal && (
        <div
          onClick={() => setNoteModal(null)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 18, padding: 28, width: 420, maxWidth: "90vw",
            }}
          >
            <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700 }}>
              {noteModal.actionLabel} Service
            </h3>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: "rgba(255,255,255,0.45)" }}>
              {noteModal.requireNote
                ? "A rejection note is required. The customer will be notified."
                : "Optionally leave a note for the customer before confirming."}
            </p>
            {(noteModal.requireNote || noteModal.nextStatus !== "accepted") && (
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder={noteModal.requireNote ? "Reason for rejection…" : "Optional note for the customer…"}
                rows={4}
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "#111", color: "#fff",
                  border: `1px solid ${noteModal.requireNote ? "rgba(248,113,113,0.4)" : "rgba(255,255,255,0.12)"}`,
                  borderRadius: 10, padding: "12px 14px", fontSize: 13, resize: "vertical",
                  outline: "none", fontFamily: "inherit",
                }}
              />
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 18, justifyContent: "flex-end" }}>
              <button
                onClick={() => setNoteModal(null)}
                style={{
                  background: "transparent", color: "rgba(255,255,255,0.55)",
                  border: "1px solid rgba(255,255,255,0.15)", borderRadius: 9,
                  padding: "9px 20px", fontSize: 13, cursor: "pointer",
                }}
              >Cancel</button>
              <button
                onClick={submitStatusUpdate}
                style={{
                  background: "#ef4444", color: "#fff", border: "none", borderRadius: 9,
                  padding: "9px 22px", fontSize: 13, fontWeight: 600, cursor: "pointer",
                }}
              >Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
