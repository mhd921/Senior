const API_BASE = "http://localhost:5000";

export function resolveMediaUrl(value) {
  if (!value) return "";

  const normalized = String(value).replace(/\\/g, "/").trim();

  if (/^(https?:|blob:|data:)/i.test(normalized)) {
    return normalized;
  }

  if (normalized.startsWith("/uploads/")) {
    return `${API_BASE}${normalized}`;
  }

  if (normalized.startsWith("uploads/")) {
    return `${API_BASE}/${normalized}`;
  }

  if (normalized.startsWith("/images/")) {
    return `${API_BASE}${normalized}`;
  }

  if (normalized.startsWith("images/")) {
    return `${API_BASE}/${normalized}`;
  }

  return normalized;
}
