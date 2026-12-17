/**
 * Mock backend for authentication. A real implementation must expose the same methods:
 *   login({ email, password })              -> Promise<User>
 *   signup({ name, email, phone, password }) -> Promise<User>
 *   getProfessionals()                       -> Promise<{ name, email }[]>
 * User: { name, email, phone, role: "client" | "professional" }
 * login and signup reject with an Error whose message can be shown to the user.
 * `demoCredentials` is mock-only: the login page shows it while there is no real backend.
 * Professional names are stored without "Dr." / "Dra."; the screens add the title.
 */

const STORAGE_KEY = "sorriclinic:users";
const RESPONSE_DELAY_MS = 700;

export const DEMO_USER = {
  name: "Paciente Demo",
  email: "demo@exemplo.com",
  phone: "(31) 99999-0000",
  password: "demo1234",
  role: "client",
};

// Extra patients with appointments already booked, to show the professionals' day filter
export const MOCK_PATIENTS = [
  {
    name: "Mariana Alves",
    email: "mariana.alves@exemplo.com",
    phone: "(31) 98888-1111",
    password: "demo1234",
    role: "client",
  },
  {
    name: "Lucas Ferreira",
    email: "lucas.ferreira@exemplo.com",
    phone: "(31) 98888-2222",
    password: "demo1234",
    role: "client",
  },
];

// Professional accounts are created by the clinic, not through the sign-up page
export const MOCK_PROFESSIONALS = [
  {
    name: "Camila Rocha",
    email: "camila.rocha@sorriclinic.com",
    phone: "(31) 3333-0001",
    password: "prof1234",
    role: "professional",
  },
  {
    name: "Rafael Mendes",
    email: "rafael.mendes@sorriclinic.com",
    phone: "(31) 3333-0002",
    password: "prof1234",
    role: "professional",
  },
  {
    name: "Juliana Prado",
    email: "juliana.prado@sorriclinic.com",
    phone: "(31) 3333-0003",
    password: "prof1234",
    role: "professional",
  },
];

const SEED_USERS = [DEMO_USER, ...MOCK_PATIENTS, ...MOCK_PROFESSIONALS];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Users persist in localStorage so a page reload keeps the accounts created.
// Seed accounts always come from the code (so edits here take effect), and accounts without a role are clients.
function readUsers() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  const signedUpUsers = saved.filter((user) => !SEED_USERS.some((seed) => seed.email === user.email));
  return [...SEED_USERS, ...signedUpUsers].map((user) => ({ role: "client", ...user }));
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// Never send the password back, like a real API would
function toPublicUser(user) {
  return { name: user.name, email: user.email, phone: user.phone, role: user.role };
}

// Mock-only helper so the calendar mock can show patient and professional names
export function findMockUser(email) {
  const user = readUsers().find((item) => item.email === email);
  return user ? toPublicUser(user) : null;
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

    const user = { name: name.trim(), email: normalizedEmail, phone, password, role: "client" };
    saveUsers([...users, user]);

    return toPublicUser(user);
  },

  async getProfessionals() {
    await wait(RESPONSE_DELAY_MS);
    return readUsers()
      .filter((user) => user.role === "professional")
      .map((user) => ({ name: user.name, email: user.email }));
  },
};
