import { fetchJson } from "../../../utils/fetchJson";
import { getMockUsers } from "../../auth/services/mockAuthService";
import { APPOINTMENT_TYPES } from "../utils/appointmentTypes";
import { fromDateKey, isPast, isWeekend, toDateKey } from "../utils/dates";

/**
 * Mock backend for appointments. A real implementation must expose the same methods:
 *   getAppointments({ email, role })                -> Promise<Appointment[]>
 *     clients get the appointments they booked; professionals get the ones booked with them
 *   getDaySlots({ email, date, professionalEmail }) -> Promise<Slot[]>
 *   createAppointment({ email, date, time, type, professionalEmail }) -> Promise<Appointment>
 *   cancelAppointment({ email, id })                -> Promise<void>   (patient or professional)
 * Slot: { time: "HH:MM", available: boolean }
 * Appointment: {
 *   id, date: "YYYY-MM-DD", time: "HH:MM",
 *   type: "routine" | "follow-up" | "urgent",
 *   patient: { name, email },
 *   professional: { name, email }
 * }
 * The sample appointments are read from public/data/appointments.json, as if they came from a server.
 */

const STORAGE_KEY = "sorriclinic:appointments";
const SEED_PATH = "data/appointments.json";
const RESPONSE_DELAY_MS = 500;
const OPENING_HOURS = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Appointments are stored per patient e-mail: { "ana@exemplo.com": [ ... ] }.
// Sample patients missing from the saved data are added, so the professional views always have data.
async function readAll() {
  const seeds = await fetchJson(SEED_PATH);
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  const missingPatients = Object.keys(seeds).filter((email) => !saved[email]);
  if (missingPatients.length === 0) return saved;

  const merged = { ...saved };
  missingPatients.forEach((email) => {
    merged[email] = seeds[email];
  });
  saveAll(merged);
  return merged;
}

function saveAll(appointmentsByPatient) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointmentsByPatient));
}

// Older saved appointments kept the whole professional object
function getProfessionalEmail(appointment) {
  return appointment.professionalEmail ?? appointment.professional?.email;
}

// Names are looked up on every read, so they always match the accounts
function toAppointment(appointment, patientEmail, usersByEmail) {
  const professionalEmail = getProfessionalEmail(appointment);
  return {
    id: appointment.id,
    date: appointment.date,
    time: appointment.time,
    type: appointment.type,
    patient: { email: patientEmail, name: usersByEmail.get(patientEmail)?.name ?? patientEmail },
    professional: professionalEmail
      ? { email: professionalEmail, name: usersByEmail.get(professionalEmail)?.name ?? "" }
      : null,
  };
}

async function getUsersByEmail() {
  const users = await getMockUsers();
  return new Map(users.map((user) => [user.email, user]));
}

async function listAll() {
  const [appointmentsByPatient, usersByEmail] = await Promise.all([readAll(), getUsersByEmail()]);
  return Object.entries(appointmentsByPatient).flatMap(([patientEmail, appointments]) =>
    appointments.map((appointment) => toAppointment(appointment, patientEmail, usersByEmail))
  );
}

// Pretends most slots were taken by patients outside the app (always the same for a given day and professional)
function isTakenByOthers(date, time, professionalEmail) {
  const day = Number(date.slice(-2));
  const hour = Number(time.slice(0, 2));
  const offset = professionalEmail.length;
  return (day + hour + offset) % 3 !== 0;
}

function isPastTime(date, time) {
  if (date !== toDateKey(new Date())) return false;
  return Number(time.slice(0, 2)) <= new Date().getHours();
}

async function listDaySlots(email, date, professionalEmail) {
  const day = fromDateKey(date);
  const isClosed = isPast(day) || isWeekend(day);

  // Busy times: any appointment of this patient, and any appointment with this professional
  const busyTimes = (await listAll())
    .filter(
      (appointment) =>
        appointment.date === date &&
        (appointment.patient.email === email || appointment.professional?.email === professionalEmail)
    )
    .map((appointment) => appointment.time);

  return OPENING_HOURS.map((time) => ({
    time,
    available:
      !isClosed &&
      !busyTimes.includes(time) &&
      !isTakenByOthers(date, time, professionalEmail) &&
      !isPastTime(date, time),
  }));
}

export const mockCalendarService = {
  async getAppointments({ email, role }) {
    await wait(RESPONSE_DELAY_MS);

    if (role === "professional") {
      return (await listAll()).filter((appointment) => appointment.professional?.email === email);
    }
    const [appointmentsByPatient, usersByEmail] = await Promise.all([readAll(), getUsersByEmail()]);
    return (appointmentsByPatient[email] ?? []).map((appointment) =>
      toAppointment(appointment, email, usersByEmail)
    );
  },

  async getDaySlots({ email, date, professionalEmail }) {
    await wait(RESPONSE_DELAY_MS);
    return listDaySlots(email, date, professionalEmail);
  },

  async createAppointment({ email, date, time, type, professionalEmail }) {
    await wait(RESPONSE_DELAY_MS);

    if (!APPOINTMENT_TYPES.some((item) => item.value === type)) {
      throw new Error("Escolha o tipo de consulta.");
    }

    const usersByEmail = await getUsersByEmail();
    if (usersByEmail.get(professionalEmail)?.role !== "professional") {
      throw new Error("Escolha um profissional.");
    }

    const slots = await listDaySlots(email, date, professionalEmail);
    const isAvailable = slots.some(
      (slot) => slot.time === time && slot.available
    );
    if (!isAvailable) {
      throw new Error("Este horário não está mais disponível. Escolha outro.");
    }

    const appointment = { id: crypto.randomUUID(), date, time, type, professionalEmail };
    const appointmentsByPatient = await readAll();
    appointmentsByPatient[email] = [...(appointmentsByPatient[email] ?? []), appointment];
    saveAll(appointmentsByPatient);
    return toAppointment(appointment, email, usersByEmail);
  },

  async cancelAppointment({ email, id }) {
    await wait(RESPONSE_DELAY_MS);

    const appointmentsByPatient = await readAll();
    for (const [patientEmail, appointments] of Object.entries(appointmentsByPatient)) {
      const appointment = appointments.find((item) => item.id === id);
      const canCancel =
        appointment && (patientEmail === email || getProfessionalEmail(appointment) === email);

      if (canCancel) {
        appointmentsByPatient[patientEmail] = appointments.filter((item) => item.id !== id);
        saveAll(appointmentsByPatient);
        return;
      }
    }

    throw new Error("Consulta não encontrada.");
  },
};
