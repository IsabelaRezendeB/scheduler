import { fromDateKey, isPast, isWeekend, toDateKey } from "../utils/dates";

/**
 * Mock backend for appointments. A real implementation must expose the same methods:
 *   getAppointments({ email })                -> Promise<Appointment[]>
 *   getAvailableSlots({ email, date })        -> Promise<string[]>   e.g. ["08:00", "09:00"]
 *   createAppointment({ email, date, time })  -> Promise<Appointment>
 *   cancelAppointment({ email, id })          -> Promise<void>
 * Appointment: { id, date: "YYYY-MM-DD", time: "HH:MM" }
 */

const STORAGE_KEY = "sorriclinic:appointments";
const RESPONSE_DELAY_MS = 500;
const OPENING_HOURS = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Appointments are stored per user e-mail: { "ana@exemplo.com": [ ... ] }
function readAll() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : {};
}

function saveAll(appointmentsByUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointmentsByUser));
}

// Every user starts with one upcoming appointment so the cancel flow can be shown
function createFirstAppointment() {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  while (isWeekend(date)) {
    date.setDate(date.getDate() + 1);
  }
  return { id: crypto.randomUUID(), date: toDateKey(date), time: "10:00" };
}

function readUserAppointments(email) {
  const appointmentsByUser = readAll();
  if (!appointmentsByUser[email]) {
    appointmentsByUser[email] = [createFirstAppointment()];
    saveAll(appointmentsByUser);
  }
  return appointmentsByUser[email];
}

function saveUserAppointments(email, appointments) {
  saveAll({ ...readAll(), [email]: appointments });
}

// Pretends some slots were taken by other patients (always the same for a given day)
function isTakenByOthers(date, time) {
  const day = Number(date.slice(-2));
  const hour = Number(time.slice(0, 2));
  return (day * hour) % 7 === 0;
}

function isPastTime(date, time) {
  if (date !== toDateKey(new Date())) return false;
  return Number(time.slice(0, 2)) <= new Date().getHours();
}

function listAvailableSlots(email, date) {
  const day = fromDateKey(date);
  if (isPast(day) || isWeekend(day)) return [];

  const bookedTimes = readUserAppointments(email)
    .filter((appointment) => appointment.date === date)
    .map((appointment) => appointment.time);

  return OPENING_HOURS.filter(
    (time) => !bookedTimes.includes(time) && !isTakenByOthers(date, time) && !isPastTime(date, time)
  );
}

export const mockCalendarService = {
  async getAppointments({ email }) {
    await wait(RESPONSE_DELAY_MS);
    return readUserAppointments(email);
  },

  async getAvailableSlots({ email, date }) {
    await wait(RESPONSE_DELAY_MS);
    return listAvailableSlots(email, date);
  },

  async createAppointment({ email, date, time }) {
    await wait(RESPONSE_DELAY_MS);

    if (!listAvailableSlots(email, date).includes(time)) {
      throw new Error("Este horário não está mais disponível. Escolha outro.");
    }

    const appointment = { id: crypto.randomUUID(), date, time };
    saveUserAppointments(email, [...readUserAppointments(email), appointment]);
    return appointment;
  },

  async cancelAppointment({ email, id }) {
    await wait(RESPONSE_DELAY_MS);
    saveUserAppointments(
      email,
      readUserAppointments(email).filter((appointment) => appointment.id !== id)
    );
  },
};
