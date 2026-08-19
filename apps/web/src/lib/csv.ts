/**
 * Client-side CSV export helper (mock phase).
 *
 * Builds a CSV string from rows and triggers a browser download.
 * Fase 3 may move export to the API (ARCHITECTURE §5.5), but the
 * column contract (tanggal, nama, email, jam in, jam out, status, keterangan)
 * stays the same.
 */

/** Escape a single CSV field per RFC 4180. */
function escapeField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Build a CSV document from a header row and data rows.
 * Every row must have the same length as the header.
 */
export function buildCsv(header: string[], rows: string[][]): string {
  const lines = [header, ...rows].map((row) => row.map(escapeField).join(","));
  return `${lines.join("\r\n")}\r\n`;
}

/**
 * Trigger a browser download for the given CSV content.
 */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Convenience helper: export a full CSV (header + rows) in one call.
 */
export function exportCsv(filename: string, header: string[], rows: string[][]): void {
  downloadCsv(filename, buildCsv(header, rows));
}
