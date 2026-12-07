// frontend/src/lib/authToken.js
// Tokens de Supabase Auth usados para autenticar las peticiones al backend.

const AUTH_TOKEN_KEY = 'auth_token';
let accessTokenMemory = null;
let refreshTokenMemory = null;

export function setAuthTokens(accessToken, refreshToken) {
  if (accessToken) accessTokenMemory = accessToken;
  if (refreshToken) refreshTokenMemory = refreshToken;
}

export function clearAuthTokens() {
  // Limpieza de compatibilidad por si versiones anteriores persistieron el token.
  localStorage.removeItem(AUTH_TOKEN_KEY);
  accessTokenMemory = null;
  refreshTokenMemory = null;
}

export function getAuthToken() {
  return accessTokenMemory;
}

export function getRefreshToken() {
  return refreshTokenMemory;
}

export function hasAuthToken() {
  return Boolean(getAuthToken());
}
