import { fetchJson } from "../../../utils/fetchJson";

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
 * `getDemoAccounts()` is mock-only: the login page lists them while there is no real backend.
 * The sample accounts are read from public/data/users.json, as if they came from a server.
 * Professional names are stored without "Dr." / "Dra."; the screens add the title.
 */

const STORAGE_KEY = "sorriclinic:users";
const SEED_PATH = "data/users.json";
const RESPONSE_DELAY_MS = 700;

// Accounts listed on the login page so the MVP can be tried as a patient and as a professional
const DEMO_ACCOUNT_EMAILS = ["marcelo.barbosa@exemplo.com", "isabela.silva@sorriclinic.com"];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Users persist in localStorage so a page reload keeps the accounts and the changes made in the app.
// Sample accounts missing from the saved data are added, and accounts without a role are clients.
async function readUsers() {
  const seedUsers = await fetchJson(SEED_PATH);
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  const missingSeeds = seedUsers.filter((seed) => !saved.some((user) => user.email === seed.email));
  return [...saved, ...missingSeeds].map((user) => ({ role: "client", ...user }));
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// Never send the password back, like a real API would
function toPublicUser(user) {
  return { name: user.name, email: user.email, phone: user.phone, role: user.role };
}

async function updateUser(email, changes) {
  const users = await readUsers();
  const user = users.find((item) => item.email === email);
  if (!user) throw new Error("Conta não encontrada.");

  const updatedUser = { ...user, ...changes };
  saveUsers(users.map((item) => (item.email === email ? updatedUser : item)));
  return updatedUser;
}

function fieldError(field, message) {
  return Object.assign(new Error(message), { field });
}

async function requireProfessional(email) {
  const users = await readUsers();
  if (users.find((item) => item.email === email)?.role !== "professional") {
    throw new Error("Apenas profissionais podem gerenciar permissões.");
  }
}

// Mock-only helper so the calendar mock can show patient and professional names
export async function getMockUsers() {
  return (await readUsers()).map(toPublicUser);
}

export const mockAuthService = {
  // Reads the current data, so the login card follows a name or password changed in the settings.
  // No simulated delay: this helper only exists while there is no real backend.
  async getDemoAccounts() {
    const users = await readUsers();
    return DEMO_ACCOUNT_EMAILS.map((email) => {
      const { name, role, password } = users.find((user) => user.email === email);
      return { name, email, role, password };
    });
  },

  async login({ email, password }) {
    await wait(RESPONSE_DELAY_MS);

    const user = (await readUsers()).find((item) => item.email === email.trim().toLowerCase());
    if (!user || user.password !== password) {
      throw new Error("E-mail ou senha incorretos.");
    }

    return toPublicUser(user);
  },

  async signup({ name, email, phone, password }) {
    await wait(RESPONSE_DELAY_MS);

    const users = await readUsers();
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
    return (await readUsers())
      .filter((user) => user.role === "professional")
      .map((user) => ({ name: user.name, email: user.email }));
  },

  async updateProfile({ email, name }) {
    await wait(RESPONSE_DELAY_MS);

    if (!name.trim()) throw new Error("Informe seu nome.");
    return toPublicUser(await updateUser(email, { name: name.trim() }));
  },

  async changePassword({ email, currentPassword, newPassword }) {
    await wait(RESPONSE_DELAY_MS);

    const user = (await readUsers()).find((item) => item.email === email);
    if (!user || user.password !== currentPassword) {
      throw fieldError("currentPassword", "A senha atual está incorreta.");
    }
    if (newPassword.length < 8) {
      throw fieldError("newPassword", "A nova senha deve ter pelo menos 8 caracteres.");
    }
    if (newPassword === currentPassword) {
      throw fieldError("newPassword", "A nova senha deve ser diferente da atual.");
    }

    await updateUser(email, { password: newPassword });
  },

  async getUsers({ email }) {
    await wait(RESPONSE_DELAY_MS);

    await requireProfessional(email);
    return (await readUsers())
      .map(toPublicUser)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  },

  // Applies all role changes in a single request, after checking every one of them
  async updateUserRoles({ email, changes }) {
    await wait(RESPONSE_DELAY_MS);

    await requireProfessional(email);
    if (changes.some((change) => change.email === email)) {
      throw new Error("Você não pode alterar a sua própria permissão.");
    }
    if (changes.some(({ role }) => role !== "client" && role !== "professional")) {
      throw new Error("Permissão inválida.");
    }

    const updatedUsers = [];
    for (const { email: userEmail, role } of changes) {
      updatedUsers.push(toPublicUser(await updateUser(userEmail, { role })));
    }
    return updatedUsers;
  },
};
