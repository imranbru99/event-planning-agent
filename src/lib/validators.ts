export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

export function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function requireText(value: string, label: string, min: number, max: number): Parsed<string> {
  if (value.length < min) return { ok: false, error: `${label} must be at least ${min} characters.` };
  if (value.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  return { ok: true, value };
}

export function optionalText(value: string, label: string, max: number): Parsed<string> {
  if (value.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  return { ok: true, value };
}

export function parseEmail(value: string): Parsed<string> {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, value: email };
}

export function optionalEmail(value: string): Parsed<string> {
  if (!value) return { ok: true, value: "" };
  return parseEmail(value);
}

export function parsePassword(value: string): Parsed<string> {
  if (value.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
  if (value.length > 72) return { ok: false, error: "Password must be 72 characters or fewer." };
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return { ok: false, error: "Password must include a letter and a number." };
  }
  return { ok: true, value };
}

export function parseIntIn(value: string, label: string, min: number, max: number): Parsed<number> {
  if (!/^-?\d+$/.test(value)) return { ok: false, error: `${label} must be a whole number.` };
  const n = Number(value);
  if (n < min || n > max) return { ok: false, error: `${label} must be between ${min} and ${max}.` };
  return { ok: true, value: n };
}

export function parseGuestCount(value: string): Parsed<number> {
  if (!value) return { ok: true, value: 0 };
  return parseIntIn(value, "Guest count", 0, 5000);
}

export function parseDateOnly(value: string): Parsed<Date> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { ok: false, error: "Enter a valid date." };
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return { ok: false, error: "Enter a valid date." };
  return { ok: true, value: date };
}

export function parseCents(value: string, label: string, allowZero: boolean): Parsed<number> {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return { ok: false, error: `${label} should look like 8000 or 8000.00.` };
  }
  const cents = Math.round(Number(value) * 100);
  const min = allowZero ? 0 : 1;
  if (cents < min || cents > 100_000_000) {
    return { ok: false, error: `${label} must be between ${allowZero ? "0.00" : "0.01"} and 1000000.00.` };
  }
  return { ok: true, value: cents };
}

export function oneOf<T extends string>(value: string, allowed: readonly T[], label: string): Parsed<T> {
  if ((allowed as readonly string[]).includes(value)) return { ok: true, value: value as T };
  return { ok: false, error: `Choose a valid ${label}.` };
}

export function safeNext(value: string | null | undefined) {
  if (!value) return "/desk";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/desk";
  }
  if (value.startsWith("/api") || value.startsWith("/login") || value.startsWith("/register")) return "/desk";
  return value;
}

export function safeReturn(value: FormDataEntryValue | null, fallback: string) {
  const raw = typeof value === "string" ? value : "";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || raw.includes("://") || raw.includes("?")) {
    return fallback;
  }
  return raw;
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function parseFeatures(raw: string) {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) return parsed;
  } catch {
    return raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

export function checked(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}
