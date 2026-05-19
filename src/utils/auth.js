/**
 * Auth Utility — centralized session helpers
 * Used across the app for consistent role-checking and logout.
 */

/** Returns the parsed user object from localStorage, or null. */
export function getUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Returns the stored JWT token, or null. */
export function getToken() {
  return localStorage.getItem('token') || null;
}

/** Returns true only if the logged-in user has the given role (case-insensitive). */
export function hasRole(role) {
  const user = getUser();
  return user?.role?.toLowerCase() === role.toLowerCase();
}

/** Clears all auth state from localStorage. */
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('adminAuth');
}
