/**
 * Helpers for the "incident date" field.
 *
 * The form takes a typed `DD/MM/YYYY` date rather than opening a native date
 * picker, which keeps the app free of another native dependency. Everything
 * the field needs to format and validate that input lives here.
 */

/** Inserts the slashes as the customer types: `12122026` -> `12/12/2026`. */
export function formatDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }
  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

/** `2026-11-21` -> `21/11/2026`, for prefilling the field. */
export function isoToDateInput(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

export type DateInputResult =
  | {ok: true; iso: string}
  | {ok: false; error: string};

/**
 * Validates a typed date and converts it to `YYYY-MM-DD`.
 *
 * Rejects malformed input, dates that do not exist (31/02), and anything in
 * the future, since an incident cannot have happened yet.
 */
export function parseDateInput(value: string): DateInputResult {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) {
    return {ok: false, error: 'Use the format DD/MM/YYYY'};
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12) {
    return {ok: false, error: 'That month does not exist'};
  }

  // Day 0 of the next month is the last day of this one.
  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) {
    return {ok: false, error: 'That day does not exist in the chosen month'};
  }

  const candidate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (candidate.getTime() > today.getTime()) {
    return {ok: false, error: 'The incident date cannot be in the future'};
  }

  const pad = (part: number) => String(part).padStart(2, '0');
  return {ok: true, iso: `${year}-${pad(month)}-${pad(day)}`};
}
