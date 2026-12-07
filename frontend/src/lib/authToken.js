// frontend/src/lib/authToken.js
// Tokens de Supabase Auth usados para autenticar las peticiones al backend.

const AUTH_TOKEN_KEY = 'auth_token';
let refreshTokenMemory = null;

export function setAuthTokens(accessToken, refreshToken) {
  if (accessToken) localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
  if (refreshToken) refreshTokenMemory = refreshToken;
}

export function clearAuthTokens() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  refreshTokenMemory = null;
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getRefreshToken() {
  return refreshTokenMemory;
}

export function hasAuthToken() {
  return Boolean(getAuthToken());
}
