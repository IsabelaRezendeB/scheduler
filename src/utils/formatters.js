const MAX_PHONE_DIGITS = 11;

/**
 * Brazilian phone mask applied while typing: keeps only digits (up to 11)
 * and adds the symbols, e.g. (31) 3333-4444 or (31) 98888-7777.
 */
export function formatPhone(value) {
  const digits = value.replace(/\D/g, "").slice(0, MAX_PHONE_DIGITS);

  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
