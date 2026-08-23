/**
 * Date helpers shared across mobile screens (display only).
 * Server truth in Fase 3 is Asia/Jakarta — these format local display values.
 * Indonesian locale: long dates (Jumat, 22 Agustus 2026) + relative time.
 */

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/** YYYY-MM-DD (storage/compare format). */
export function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function today(): string {
  return formatDate(new Date());
}

/** "Jumat, 22 Agustus 2026" */
export function formatDateLong(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

/** "22 Agu 2026" */
export function formatDateShort(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

/** "22 Agustus 2026" */
export function formatDateMedium(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Hari ini" / "Kemarin" / "3 hari lalu" / "25 Jul" / full date when older. */
export function formatRelativeDay(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.round((base.getTime() - target.getTime()) / 86_400_000);
  if (diffDays <= 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return formatDateShort(d);
}

/** "2 jam lalu", "5 menit lalu", "Baru saja", "Kemarin 14:30". */
export function formatRelativeTime(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  // Date-only values (YYYY-MM-DD) carry no time — fall back to day-relative.
  if (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return formatRelativeDay(iso);
  }
  const diffMs = Date.now() - d.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Kemarin";
  if (days < 7) return `${days} hari lalu`;
  return formatDateShort(d);
}

/** Parse YYYY-MM-DD into a local Date. */
export function parseDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "HH:MM" from a Date. */
export function formatTime(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}