export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

const AUTH_TOKEN_KEY = 'auth_token';

export function getAuthToken() {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch (e) {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch (e) {
    // Ignore storage errors
  }
}

export function clearAuthToken() {
  setAuthToken(null);
}

export function getAuthHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function checkAuth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/check-auth`, {
      method: 'GET',
      credentials: 'include',
      headers: getAuthHeaders()
    });

    if (response.ok) {
      const data = await response.json();
      return { authenticated: true, user: data.user || null };
    }

    clearAuthToken();
    return { authenticated: false, user: null };
  } catch (error) {
    return { authenticated: false, user: null };
  }
}

export async function loginWithCredentials(username, password) {
  const response = await fetch(`${API_BASE_URL}/api/v1/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password })
  });

  const data = await response.json();
  if (!response.ok) {
    return { ok: false, error: data.error || 'Invalid user name or password.' };
  }

  if (data.token) {
    setAuthToken(data.token);
  }

  return { ok: true, data };
}

export async function logoutUser() {
  try {
    await fetch(`${API_BASE_URL}/api/v1/logout`, {
      method: 'GET',
      credentials: 'include',
      headers: getAuthHeaders()
    });
  } catch (e) {
    // Clear local token even if server request fails
  } finally {
    clearAuthToken();
  }
}
