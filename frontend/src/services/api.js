const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const connected = Boolean(base);
export async function api(path, options = {}) {
  const token = sessionStorage.getItem("session");
  const response = await fetch(base + "/api" + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.message || "Request failed (" + response.status + ")",
    );
  }
  return response.json();
}
export function readLocal(name, fallback) {
  try {
    return JSON.parse(localStorage.getItem(name)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function writeLocal(name, value) {
  localStorage.setItem(name, JSON.stringify(value));
}
