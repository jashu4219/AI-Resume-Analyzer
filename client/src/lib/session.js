/**
 * Access token persistence.
 *
 * STORAGE TRADEOFF: the token lives in localStorage, which is the standard
 * choice for a bearer-token SPA and survives refreshes and new tabs. It is
 * readable by any JavaScript on the page, so a successful XSS can steal it.
 * The stronger option is an httpOnly, SameSite cookie issued by the server,
 * which JavaScript cannot read — but that requires CSRF protection and a
 * server-side session/refresh endpoint. Worth doing before launch; noted here
 * so the choice is deliberate rather than accidental.
 *
 * Every access is wrapped in try/catch because localStorage throws outright in
 * Safari private mode and when a browser blocks site data.
 */
const TOKEN_KEY = 'resumeai.accessToken';

/** Called by the response interceptor when the server rejects our credentials. */
let unauthorizedHandler = null;

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Storage unavailable — the session simply will not survive a refresh.
  }
}

export function clearToken() {
  setToken(null);
}

/**
 * Registers the callback the API layer uses to tell the auth context that the
 * session died server-side (expired, revoked, or the account was deleted).
 *
 * This indirection exists because interceptors are plain module code and cannot
 * use React hooks. Returns an unsubscribe function.
 */
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

export function notifyUnauthorized() {
  unauthorizedHandler?.();
}
