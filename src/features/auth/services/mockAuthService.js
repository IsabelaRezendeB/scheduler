/**
 * Mock backend for authentication. A real implementation must expose the same methods:
 *   login({ email, password })              -> Promise<User>
 *   signup({ name, email, phone, password }) -> Promise<User>
 *   getProfessionals()                       -> Promise<{ name, email }[]>
 *   updateProfile({ email, name })           -> Promise<User>
 *   changePassword({ email, currentPassword, newPassword }) -> Promise<void>
 *   getUsers({ email })                      -> Promise<User[]>   (professionals only)
 *   updateUserRoles({ email, changes: [{ email, role }] }) -> Promise<User[]> (professionals only)
 * User: { name, email, phone, role: "client" | "professional" }
 * Methods reject with an Error whose message can be shown to the user;
 * when the problem is in a specific form field, the error also has `field` with that field's name.
 * `demoCredentials` is mock-only: the login page shows it while there is no real backend.
 * Professional names are stored without "Dr." / "Dra."; the screens add the title.
 */

const STORAGE_KEY = "sorriclinic:users";
const RESPONSE_DELAY_MS = 700;

export const DEMO_USER = {
  name: "Marcelo Barbosa",
  email: "marcelo.barbosa@exemplo.com",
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
    name: "Isabela Silva",
    email: "isabela.silva@sorriclinic.com",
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

// Users persist in localStorage so a page reload keeps the accounts and the changes made in the app.
// Seed accounts missing from the saved data are added, and accounts without a role are clients.
function readUsers() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  const missingSeeds = SEED_USERS.filter((seed) => !saved.some((user) => user.email === seed.email));
  return [...saved, ...missingSeeds].map((user) => ({ role: "client", ...user }));
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// Never send the password back, like a real API would
function toPublicUser(user) {
  return { name: user.name, email: user.email, phone: user.phone, role: user.role };
}

function updateUser(email, changes) {
  const users = readUsers();
  const user = users.find((item) => item.email === email);
  if (!user) throw new Error("Conta não encontrada.");

  const updatedUser = { ...user, ...changes };
  saveUsers(users.map((item) => (item.email === email ? updatedUser : item)));
  return updatedUser;
}

function fieldError(field, message) {
  return Object.assign(new Error(message), { field });
}

function requireProfessional(email) {
  if (readUsers().find((item) => item.email === email)?.role !== "professional") {
    throw new Error("Apenas profissionais podem gerenciar permissões.");
  }
}

// Mock-only helper so the calendar mock can show patient and professional names
export function findMockUser(email) {
  const user = readUsers().find((item) => item.email === email);
  return user ? toPublicUser(user) : null;
}

export const mockAuthService = {
  // Read on every access, so the login card follows a password changed in the settings
  get demoCredentials() {
    const demo = readUsers().find((user) => user.email === DEMO_USER.email);
    return { email: demo.email, password: demo.password };
  },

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
      throw fieldError("email", "Este e-mail já está cadastrado.");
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

  async updateProfile({ email, name }) {
    await wait(RESPONSE_DELAY_MS);

    if (!name.trim()) throw new Error("Informe seu nome.");
    return toPublicUser(updateUser(email, { name: name.trim() }));
  },

  async changePassword({ email, currentPassword, newPassword }) {
    await wait(RESPONSE_DELAY_MS);

    const user = readUsers().find((item) => item.email === email);
    if (!user || user.password !== currentPassword) {
      throw fieldError("currentPassword", "A senha atual está incorreta.");
    }
    if (newPassword.length < 8) {
      throw fieldError("newPassword", "A nova senha deve ter pelo menos 8 caracteres.");
    }
    if (newPassword === currentPassword) {
      throw fieldError("newPassword", "A nova senha deve ser diferente da atual.");
    }

    updateUser(email, { password: newPassword });
  },

  async getUsers({ email }) {
    await wait(RESPONSE_DELAY_MS);

    requireProfessional(email);
    return readUsers()
      .map(toPublicUser)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  },

  // Applies all role changes in a single request, after checking every one of them
  async updateUserRoles({ email, changes }) {
    await wait(RESPONSE_DELAY_MS);

    requireProfessional(email);
    if (changes.some((change) => change.email === email)) {
      throw new Error("Você não pode alterar a sua própria permissão.");
    }
    if (changes.some(({ role }) => role !== "client" && role !== "professional")) {
      throw new Error("Permissão inválida.");
    }

    return changes.map((change) => toPublicUser(updateUser(change.email, { role: change.role })));
  },
};
