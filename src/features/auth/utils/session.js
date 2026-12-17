// Logged user kept in localStorage so a page reload keeps the session
const SESSION_KEY = "sorriclinic:session";

export function getSessionUser() {
  const saved = localStorage.getItem(SESSION_KEY);
  return saved ? JSON.parse(saved) : null;
}

export function saveSessionUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}
