export const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const longDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

// Dates are handled as "YYYY-MM-DD" keys to avoid timezone surprises
export function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function isWeekend(date) {
  return date.getDay() === 0 || date.getDay() === 6;
}

export function isPast(date) {
  return toDateKey(date) < toDateKey(new Date());
}

// Days of the month, preceded by empty cells so the 1st lands on the right weekday
export function getMonthCells(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const emptyCells = Array(new Date(year, month, 1).getDay()).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1));
  return [...emptyCells, ...days];
}

export function formatMonth(date) {
  return monthFormatter.format(date);
}

export function formatLongDate(dateKey) {
  return longDateFormatter.format(fromDateKey(dateKey));
}

export function formatShortDate(dateKey) {
  return shortDateFormatter.format(fromDateKey(dateKey));
}
