/** Small formatting helpers. No dependencies, so behaviour is predictable. */

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * `2026-03-12` -> `12 Mar 2026`.
 * Parsed by hand rather than with `new Date(...)` so the result never shifts
 * by a day because of the device time zone.
 */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${pad(day)} ${MONTHS[month - 1]} ${year}`;
}

/** `2026-03-12T09:05:00.000Z` -> `12 Mar 2026, 02:35 pm` (device time zone). */
export function formatDateTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return isoTimestamp;
  }
  const hours = date.getHours();
  const suffix = hours >= 12 ? 'pm' : 'am';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return (
    `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}` +
    `, ${pad(hour12)}:${pad(date.getMinutes())} ${suffix}`
  );
}

/**
 * Indian digit grouping: 1234567 -> `12,34,567`.
 * Last three digits, then pairs.
 */
export function formatCurrency(amount: number): string {
  const rounded = Math.round(Math.abs(amount));
  const digits = String(rounded);
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}`
    : lastThree;
  return `${amount < 0 ? '-' : ''}\u20B9${grouped}`;
}

/** Bytes -> `820 KB` / `1.4 MB`. Returns `--` when the size is unknown. */
export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) {
    return '--';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  return `${(kb / 1024).toFixed(1)} MB`;
}

/** Today as `YYYY-MM-DD` in the device time zone. */
export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Whole days from `from` to `to`. Negative when `to` is in the past. */
export function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from.slice(0, 10)}T00:00:00`);
  const end = Date.parse(`${to.slice(0, 10)}T00:00:00`);
  return Math.round((end - start) / 86_400_000);
}

/** Keeps the file extension visible on long names: `scan_of_the_...pdf`. */
export function truncateMiddle(value: string, max = 26): string {
  if (value.length <= max) {
    return value;
  }
  const head = value.slice(0, max - 9);
  const tail = value.slice(-6);
  return `${head}...${tail}`;
}

/** `image/jpeg` -> `JPEG`, `application/pdf` -> `PDF`. */
export function fileKindLabel(mimeType: string, name: string): string {
  const fromName = name.includes('.') ? name.split('.').pop() : '';
  if (fromName && fromName.length <= 4) {
    return fromName.toUpperCase();
  }
  const subtype = mimeType.split('/')[1] ?? 'file';
  return subtype.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase() || 'FILE';
}
