import axios from 'axios';

/**
 * Shared backend API client. AI/microservice endpoints also go through the
 * backend proxy, keeping authentication and service credentials server-side.
 */
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
export const API_BASE_URL = (configuredApiBaseUrl || '/api').replace(/\/+$/, '');

const ACCESS_TOKEN_KEY = 'closetly_access_token';
const REFRESH_TOKEN_KEY = 'closetly_refresh_token';

/** Error shape surfaced to every consumer (matches the old ApiError). */
export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

/* ------------------------------------------------------------------
   Token storage — identical keys to the previous frontend so existing
   logged-in sessions survive the migration.
   ------------------------------------------------------------------ */
export const tokenStorage = {
  getAccessToken() {
    try {
      return localStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  getRefreshToken() {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setTokens(accessToken, refreshToken) {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

export function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

/** Query a server-provided filter object into a URLSearchParams string. */
export function toQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.append(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

/* ------------------------------------------------------------------
   Axios instance
   ------------------------------------------------------------------ */
export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // httpOnly cookie auth is also supported by the backend
  timeout: 30000,
});

http.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token && !isTokenExpired(token)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Let the browser set the multipart boundary.
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

/* ------------------------------------------------------------------
   Unauthorized handling
   On 401 we try a single refresh (all concurrent 401s share it), retry
   the original request once, and if the refresh fails notify auth
   subscribers so they can drop the session and redirect to /login.
   ------------------------------------------------------------------ */
const AUTH_ENDPOINTS_WITHOUT_REFRESH = ['/auth/login', '/auth/signup', '/auth/refresh'];
const UNAUTHORIZED_EVENT = 'closetly:unauthorized';
let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return false;

  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken },
      { withCredentials: true, timeout: 15000 }
    );
    const tokens = response.data?.data;
    if (!tokens?.accessToken) return false;
    tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken);
    return true;
  } catch {
    return false;
  }
}

function requestRefresh() {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function notifyUnauthorized() {
  tokenStorage.clear();
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
}

export function subscribeToUnauthorized(listener) {
  window.addEventListener(UNAUTHORIZED_EVENT, listener);
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, listener);
}

function normalizeError(error) {
  if (error instanceof ApiError) return error;

  if (axios.isCancel(error)) {
    return new ApiError(0, 'Request cancelled');
  }

  const response = error.response;
  if (response) {
    const data = response.data || {};
    const message =
      typeof data.message === 'string'
        ? data.message
        : typeof data.detail === 'string'
          ? data.detail
          : 'Request failed';
    return new ApiError(response.status, message, data.errors || null);
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError(0, 'The request timed out. Please try again.');
  }

  return new ApiError(0, 'Network error. Please check your connection and try again.');
}

/**
 * Unwraps `{ success, data }` envelopes. Returns `data.data` when present,
 * otherwise the raw body (some endpoints return only a message).
 */
async function send(config) {
  const url = typeof config === 'string' ? config : config.url;
  const skipRefresh = AUTH_ENDPOINTS_WITHOUT_REFRESH.some((path) => url.startsWith(path));

  try {
    const response = await http.request(config);
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    if (status !== 401 || skipRefresh) {
      throw normalizeError(error);
    }

    const refreshed = await requestRefresh();
    if (!refreshed) {
      notifyUnauthorized();
      throw new ApiError(401, 'Your session has expired. Please log in again.');
    }

    try {
      const response = await http.request(config);
      return response.data;
    } catch (retryError) {
      if (retryError.response?.status === 401) notifyUnauthorized();
      throw normalizeError(retryError);
    }
  }
}

/** Perform a request and return the `data` payload. */
export async function request(config) {
  const body = await send(config);
  if (body && typeof body === 'object' && 'data' in body && body.success !== false) {
    return body.data;
  }
  return body;
}

export default http;
