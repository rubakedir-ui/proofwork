const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "proofwork_auth_token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Cannot reach ProofWork backend API. Make sure the backend server is running.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.code = data?.code;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Health
  health: () => apiRequest("/health"),

  // Auth
  requestNonce: (walletAddress) =>
    apiRequest("/auth/nonce", {
      method: "POST",
      body: JSON.stringify({ walletAddress }),
    }),
  verifySignature: (payload) =>
    apiRequest("/auth/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMe: () => apiRequest("/auth/me"),
  updateProfile: (displayName) =>
    apiRequest("/auth/me", {
      method: "PUT",
      body: JSON.stringify({ displayName }),
    }),

  // Dashboard Stats
  getStats: () => apiRequest("/stats"),

  // Projects
  listProjects: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
    ).toString();
    return apiRequest(`/projects${qs ? `?${qs}` : ""}`);
  },
  getProject: (id) => apiRequest(`/projects/${encodeURIComponent(id)}`),
  createProject: (payload) =>
    apiRequest("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProject: (id, payload) =>
    apiRequest(`/projects/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  addProjectMember: (id, walletAddress) =>
    apiRequest(`/projects/${encodeURIComponent(id)}/members`, {
      method: "POST",
      body: JSON.stringify({ walletAddress }),
    }),

  // Contributions
  listContributions: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
    ).toString();
    return apiRequest(`/contributions${qs ? `?${qs}` : ""}`);
  },
  getContribution: (id) => apiRequest(`/contributions/${encodeURIComponent(id)}`),
  createContribution: (payload) =>
    apiRequest("/contributions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  confirmContribution: (id, payload) =>
    apiRequest(`/contributions/${encodeURIComponent(id)}/confirm`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  verifyContribution: (id) =>
    apiRequest(`/contributions/${encodeURIComponent(id)}/verify`, {
      method: "POST",
    }),

  // Team
  getTeam: () => apiRequest("/team"),
};
