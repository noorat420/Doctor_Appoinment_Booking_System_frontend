// Mobile numbers -> E.164. Mirrors backend utils/validation.py::parse_phone (the server
// re-validates and stores the normalised value). Default country: India (+91).

export const PHONE_ERROR = "Enter a valid mobile number, e.g. +91 98765 43210";
const DEFAULT_COUNTRY = "91";

/** "98765 43210" / "+44 7700 900123" -> "+919876543210" / "+447700900123"; invalid -> null. */
export function normalizePhone(value) {
  if (typeof value !== "string") return null;
  let raw = value.trim().replace(/[\s\-().]/g, "");
  if (raw.startsWith("00")) raw = `+${raw.slice(2)}`;

  let digits;
  if (raw.startsWith("+")) digits = raw.slice(1);
  else if (raw.length === 10) digits = DEFAULT_COUNTRY + raw;
  else if (raw.length === 11 && raw.startsWith("0")) digits = DEFAULT_COUNTRY + raw.slice(1);
  else if (raw.length === 12 && raw.startsWith(DEFAULT_COUNTRY)) digits = raw;
  else return null;

  if (!/^\d{8,15}$/.test(digits) || digits[0] === "0") return null;
  if (digits.startsWith("91") && (digits.length !== 12 || !"6789".includes(digits[2]))) return null;
  return `+${digits}`;
}

/** "+919876543210" -> "+91 98765 43210" (other countries shown as stored). */
export function formatPhone(e164) {
  if (!e164) return "";
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}
