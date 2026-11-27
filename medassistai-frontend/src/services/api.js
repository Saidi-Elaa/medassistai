// Central place for talking to the backend + keeping the login session.

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080";

const TOKEN_KEY = "medAssistToken";
const USER_KEY = "medAssistUser";
const PAGE_KEY = "medAssistPage";

export const LOGOUT_EVENT = "medassist:logout";

// ---------------- SESSION (survives page refresh) ----------------

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(PAGE_KEY);
}

export function getSavedPage() {
  return localStorage.getItem(PAGE_KEY);
}

export function savePage(page) {
  localStorage.setItem(PAGE_KEY, page);
}

// ---------------- HTTP ----------------

// fetch() + automatic "Authorization: Bearer <token>".
// If the token is invalid/expired (401) or the account was blocked,
// the session is cleared and the app goes back to the login page.
export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers["Content-Type"]
  ) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    forceLogout();
  } else if (response.status === 403) {
    const body = await response.clone().json().catch(() => null);
    if (body?.code === "ACCOUNT_BLOCKED") {
      forceLogout();
    }
  }

  return response;
}

function forceLogout() {
  clearSession();
  window.dispatchEvent(new Event(LOGOUT_EVENT));
}

// Read a JSON body without crashing on empty / non-JSON responses.
export async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// ---------------- AUTH ----------------

export async function loginRequest(email, password) {
  // plain fetch: no token needed (and an old token must not interfere)
  const response = await fetch(`${API_URL}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data?.error || "Unable to sign in.");
  }

  return data; // { token, user }
}

export async function registerRequest(payload) {
  const response = await fetch(`${API_URL}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data?.error || "Unable to create the account.");
  }

  return data;
}