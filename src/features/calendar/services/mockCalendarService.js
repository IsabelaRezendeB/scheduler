import {
  DEMO_USER,
  MOCK_PATIENTS,
  MOCK_PROFESSIONALS,
  findMockUser,
} from "../../auth/services/mockAuthService";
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
 */

const STORAGE_KEY = "sorriclinic:appointments";
const RESPONSE_DELAY_MS = 500;
const OPENING_HOURS = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const [CAMILA, RAFAEL, JULIANA] = MOCK_PROFESSIONALS.map((professional) => professional.email);

function seedAppointment(date, time, type, professionalEmail) {
  return { id: crypto.randomUUID(), date, time, type, professionalEmail };
}

// Demo data for the presentation: last week of December 2026 and January 2027, with all professionals
function createSeedAppointments() {
  const [mariana, lucas] = MOCK_PATIENTS.map((patient) => patient.email);
  return {
    [DEMO_USER.email]: [seedAppointment("2026-12-29", "10:00", "routine", CAMILA)],
    [mariana]: [
      seedAppointment("2026-12-28", "09:00", "routine", CAMILA),
      seedAppointment("2026-12-30", "14:00", "follow-up", RAFAEL),
      seedAppointment("2027-01-06", "11:00", "urgent", JULIANA),
    ],
    [lucas]: [
      seedAppointment("2026-12-28", "15:00", "follow-up", CAMILA),
      seedAppointment("2026-12-29", "08:00", "routine", JULIANA),
      seedAppointment("2027-01-05", "13:00", "routine", RAFAEL),
      seedAppointment("2027-01-12", "16:00", "urgent", CAMILA),
    ],
  };
}

// Appointments are stored per patient e-mail: { "ana@exemplo.com": [ ... ] }.
// Seeded patients missing from the saved data are added, so the professional views always have data.
function readAll() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  const seeds = createSeedAppointments();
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

// Only the seeded patients start with appointments; new patients start with none
function readPatientAppointments(email) {
  return readAll()[email] ?? [];
}

// Older saved appointments kept the whole professional object
function getProfessionalEmail(appointment) {
  return appointment.professionalEmail ?? appointment.professional?.email;
}

// Names are looked up on every read, so they always match the accounts
function toAppointment(appointment, patientEmail) {
  const professionalEmail = getProfessionalEmail(appointment);
  return {
    id: appointment.id,
    date: appointment.date,
    time: appointment.time,
    type: appointment.type,
    patient: { email: patientEmail, name: findMockUser(patientEmail)?.name ?? patientEmail },
    professional: professionalEmail
      ? { email: professionalEmail, name: findMockUser(professionalEmail)?.name ?? "" }
      : null,
  };
}

function listAll() {
  return Object.entries(readAll()).flatMap(([patientEmail, appointments]) =>
    appointments.map((appointment) => toAppointment(appointment, patientEmail))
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

function listDaySlots(email, date, professionalEmail) {
  const day = fromDateKey(date);
  const isClosed = isPast(day) || isWeekend(day);

  // Busy times: any appointment of this patient, and any appointment with this professional
  const busyTimes = listAll()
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
      return listAll().filter((appointment) => appointment.professional?.email === email);
    }
    return readPatientAppointments(email).map((appointment) => toAppointment(appointment, email));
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

    if (findMockUser(professionalEmail)?.role !== "professional") {
      throw new Error("Escolha um profissional.");
    }

    const isAvailable = listDaySlots(email, date, professionalEmail).some(
      (slot) => slot.time === time && slot.available
    );
    if (!isAvailable) {
      throw new Error("Este horário não está mais disponível. Escolha outro.");
    }

    const appointment = { id: crypto.randomUUID(), date, time, type, professionalEmail };
    const appointmentsByPatient = readAll();
    appointmentsByPatient[email] = [...readPatientAppointments(email), appointment];
    saveAll(appointmentsByPatient);
    return toAppointment(appointment, email);
  },

  async cancelAppointment({ email, id }) {
    await wait(RESPONSE_DELAY_MS);

    const appointmentsByPatient = readAll();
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
