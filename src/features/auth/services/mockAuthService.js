/**
 * Mock backend for authentication. A real implementation must expose the same methods:
 *   login({ email, password })              -> Promise<User>
 *   signup({ name, email, phone, password }) -> Promise<User>
 * Both reject with an Error whose message can be shown to the user.
 * `demoCredentials` is mock-only: the login page shows it while there is no real backend.
 */

const STORAGE_KEY = "sorriclinic:users";
const RESPONSE_DELAY_MS = 700;

const DEMO_USER = {
  name: "Paciente Demo",
  email: "demo@exemplo.com",
  phone: "(31) 99999-0000",
  password: "demo1234",
};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Users persist in localStorage so a page reload keeps the accounts created
function readUsers() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [DEMO_USER];
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// Never send the password back, like a real API would
function toPublicUser(user) {
  return { name: user.name, email: user.email, phone: user.phone };
}

export const mockAuthService = {
  demoCredentials: { email: DEMO_USER.email, password: DEMO_USER.password },

  async login({ email, password }) {
    await wait(RESPONSE_DELAY_MS);

    const user = readUsers().find((item) => item.email === email.trim().toLowerCase());
    if (!user || user.password !== password) {
      throw new Error("E-mail ou senha incorretos.");
    }

    return toPublicUser(user);
  },

  async signup({ name, email, phone, password }) {
    await wait(RESPONSE_DELAY_MS);

    const users = readUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((item) => item.email === normalizedEmail)) {
      throw new Error("Este e-mail já está cadastrado.");
    }

    const user = { name: name.trim(), email: normalizedEmail, phone, password };
    saveUsers([...users, user]);

    return toPublicUser(user);
  },
};
