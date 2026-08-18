export function downloadTextFile(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildDailyCsv(rows: Array<{ date: string; name: string; email: string; clockIn: string; clockOut: string; status: string; note: string }>): string {
  const headers = ["tanggal", "nama", "email", "jam_in", "jam_out", "status", "keterangan"];
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [headers.join(",")];
  for (const r of rows) lines.push([r.date, r.name, r.email, r.clockIn, r.clockOut, r.status, r.note].map(esc).join(","));
  return lines.join("\n");
}
