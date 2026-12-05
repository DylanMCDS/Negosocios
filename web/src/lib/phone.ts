/** Returns the 10-digit Mexican mobile number, or null when the text is not one. Accepts +52, 52, the old "1" and separators. */
export function normalizePhone(input: string): string | null {
  if (!/^[\d\s().+-]*$/.test(input)) return null;
  let digits = input.replace(/\D/g, "");
  if (digits.length === 13 && digits.startsWith("521")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("52")) digits = digits.slice(2);
  return /^\d{10}$/.test(digits) ? digits : null;
}

/** "5512345678" → "55 1234 5678". */
export function formatPhone(digits: string): string {
  return `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`;
}
