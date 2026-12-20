const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

let tokenGetter = () => localStorage.getItem("cyberguard_token");

export function setAuthTokenGetter(fn) {
  tokenGetter = fn;
}

async function request(path, options = {}) {
  const token = await Promise.resolve(tokenGetter ? tokenGetter() : null);
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error(
      "Cannot connect to CYBERGUARD backend API. Ensure Flask is running on http://127.0.0.1:5000."
    );
    err.status = 0;
    throw err;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500
        ? "Cannot reach CYBERGUARD backend server (HTTP 500). Ensure Flask is running on http://127.0.0.1:5000."
        : `Request failed (${response.status})`;
    const err = new Error(data?.error || fallbackMessage);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  getStatus: () => request("/auth/status"),
  demoQuickLogin: () => request("/auth/demo-login", { method: "POST" }),
  googleDemoLogin: (payload) =>
    request("/auth/google-demo", { method: "POST", body: JSON.stringify(payload) }),
  registerDemo: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  loginDemo: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  forgotPassword: (email) =>
    request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  getProfile: () => request("/auth/profile"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PATCH", body: JSON.stringify(payload) }),

  analyzeMessage: (content, language) =>
    request("/analyze/message", {
      method: "POST",
      body: JSON.stringify({ content, language }),
    }),
  analyzeEmail: (content, language) =>
    request("/analyze/email", {
      method: "POST",
      body: JSON.stringify({ content, language }),
    }),
  analyzeUrl: (url, language) =>
    request("/analyze/url", {
      method: "POST",
      body: JSON.stringify({ url, language }),
    }),

  getDashboardStats: () => request("/dashboard/stats"),

  getScanHistory: ({ type = "all", q = "", sort = "desc" } = {}) => {
    const params = new URLSearchParams();
    if (type && type !== "all") params.set("type", type);
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    const qs = params.toString();
    return request(`/scans/history${qs ? `?${qs}` : ""}`);
  },
  getScanDetail: (scanId) => request(`/scans/${encodeURIComponent(scanId)}`),
  deleteScan: (scanId) =>
    request(`/scans/${encodeURIComponent(scanId)}`, { method: "DELETE" }),

  getCommunityReports: ({ type = "all", status = "all" } = {}) => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (status !== "all") params.set("status", status);
    const qs = params.toString();
    return request(`/community/reports${qs ? `?${qs}` : ""}`);
  },
  submitCommunityReport: (payload) =>
    request("/community/report", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  moderateCommunityReport: (reportId, status) =>
    request(`/community/reports/${encodeURIComponent(reportId)}/moderate`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  submitAssessment: (categoryScores) =>
    request("/assessment/submit", {
      method: "POST",
      body: JSON.stringify({ categoryScores }),
    }),
  getAssessmentHistory: () => request("/assessment/history"),

  getNotifications: () => request("/notifications"),
  markNotificationsRead: (notificationId = null) =>
    request("/notifications/read", {
      method: "POST",
      body: JSON.stringify(notificationId ? { notificationId } : {}),
    }),

  sendChat: (message, history, language) =>
    request("/chat", {
      method: "POST",
      body: JSON.stringify({ message, history, language }),
    }),
};
