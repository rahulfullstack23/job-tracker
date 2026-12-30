// Firebase REST API only — no Firebase SDK.
const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const DATABASE_URL = (import.meta.env.VITE_FIREBASE_DATABASE_URL || "").replace(
  /\/$/,
  "",
);

export const firebaseReady = Boolean(API_KEY && DATABASE_URL);

export async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Could not connect. Check your internet connection.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const code = data?.error?.message || data?.error || "";
    const messages = {
      EMAIL_EXISTS: "This email is already registered.",
      INVALID_LOGIN_CREDENTIALS: "Incorrect email or password.",
      INVALID_PASSWORD: "Incorrect email or password.",
      EMAIL_NOT_FOUND: "Incorrect email or password.",
      TOO_MANY_ATTEMPTS_TRY_LATER: "Too many attempts. Try again later.",
      USER_DISABLED: "This account has been disabled.",
      TOKEN_EXPIRED: "Your session expired. Please sign in again.",
      "Permission denied":
        "Database permission denied. Check your Firebase rules.",
    };
    throw new Error(
      messages[code] || (typeof code === "string" && code) || "Request failed.",
    );
  }
  return data;
}

export async function authenticate(email, password, signup) {
  if (!firebaseReady)
    throw new Error("Configure Firebase in your .env file first.");
  const action = signup ? "signUp" : "signInWithPassword";
  const data = await requestJson(
    `https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${encodeURIComponent(API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  return {
    uid: data.localId,
    email: data.email,
    idToken: data.idToken,
    refreshToken: data.refreshToken,
    expiresAt: Date.now() + Number(data.expiresIn) * 1000,
  };
}

export async function refreshSession(session) {
  const data = await requestJson(
    `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: session.refreshToken,
      }),
    },
  );
  return {
    ...session,
    idToken: data.id_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + Number(data.expires_in) * 1000,
  };
}

export async function databaseRequest(
  uid,
  token,
  path = "",
  method = "GET",
  value,
) {
  const childPath = path ? "/" + path : "";
  const url = `${DATABASE_URL}/users/${encodeURIComponent(uid)}${childPath}.json?auth=${encodeURIComponent(token)}`;
  return requestJson(url, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(value !== undefined ? { body: JSON.stringify(value) } : {}),
  });
}
