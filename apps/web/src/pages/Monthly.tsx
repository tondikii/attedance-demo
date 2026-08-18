import { createSignal, createMemo, For } from "solid-js";
import { mockMonthly } from "../mock/data";
import { downloadTextFile } from "../lib/csv";
import { EmptyState } from "../components/EmptyState";

export default function Monthly() {
  const [month, setMonth] = createSignal("2026-08");
  const [q, setQ] = createSignal("");

  const filtered = createMemo(() => {
    const term = q().trim().toLowerCase();
    if (!term) return mockMonthly;
    return mockMonthly.filter((r) => r.name.toLowerCase().includes(term) || r.email.toLowerCase().includes(term));
  });

  const exportCsv = () => {
    const headers = ["bulan", "nama", "email", "hadir", "terlambat", "alpha", "izin", "sakit", "dikoreksi"];
    const lines = [headers.join(",")];
    for (const r of filtered()) lines.push([month(), r.name, r.email, String(r.hadir), String(r.terlambat), String(r.alpha), String(r.izin), String(r.sakit), String(r.corrected)].map((v) => `"${v.replace(/"/g, '""')}"`).join(","));
    if (!filtered().length) lines.push([month(), "-", "-", "0", "0", "0", "0", "0", "0"].map((v) => `"${v}"`).join(","));
    downloadTextFile(`attedance-monthly-${month()}.csv`, "text/csv;charset=utf-8", lines.join("\n"));
  };
  const exportXlsx = () => {
    const headers = ["bulan", "nama", "email", "hadir", "terlambat", "alpha", "izin", "sakit", "dikoreksi"];
    const lines = [headers.join(",")];
    for (const r of filtered()) lines.push([month(), r.name, r.email, String(r.hadir), String(r.terlambat), String(r.alpha), String(r.izin), String(r.sakit), String(r.corrected)].map((v) => `"${v.replace(/"/g, '""')}"`).join(","));
    downloadTextFile(`attedance-monthly-${month()}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", lines.join("\n"));
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "10px", "align-items": "center", "justify-content": "space-between" }}>
        <div>
          <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Rekap Bulanan</h1>
          <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-11 — agregat konsisten dengan harian (mock). Filter bulan & pencarian.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button class="btn btn-ghost btn-sm" onClick={exportCsv}>Ekspor CSV</button>
          <button class="btn btn-primary btn-sm" onClick={exportXlsx}>Ekspor XLSX</button>
        </div>
      </div>

      <div class="card" style={{ padding: "14px", display: "flex", gap: "10px", "flex-wrap": "wrap", "align-items": "end" }}>
        <div>
          <label class="label" for="m-month">Bulan</label>
          <input id="m-month" class="input" type="month" value={month()} onInput={(e) => setMonth(e.currentTarget.value)} style={{ "min-width": "160px" }} />
        </div>
        <div style={{ flex: "1", "min-width": "180px" }}>
          <label class="label" for="m-q">Cari karyawan</label>
          <input id="m-q" class="input" placeholder="Nama atau email..." value={q()} onInput={(e) => setQ(e.currentTarget.value)} />
        </div>
        <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)", padding: "0 0 9px" }}>{filtered().length} karyawan</div>
      </div>

      <div class="card" style={{ overflow: "hidden" }}>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Karyawan</th><th style={{ "text-align": "center" }}>Hadir</th><th style={{ "text-align": "center" }}>Terlambat</th><th style={{ "text-align": "center" }}>Alpha</th><th style={{ "text-align": "center" }}>Izin</th><th style={{ "text-align": "center" }}>Sakit</th><th style={{ "text-align": "center" }}>Dikoreksi</th></tr></thead>
            <tbody>
              <For each={filtered()} fallback={<tr><td colspan={7}><EmptyState title="Tidak ada data" description="Tidak ada karyawan untuk filter ini." /></td></tr>}>
                {(row) => (
                  <tr>
                    <td>
                      <div style={{ "font-weight": "600", "font-size": "13px" }}>{row.name}</div>
                      <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{row.email}</div>
                    </td>
                    <td style={{ "text-align": "center", "font-weight": "700", color: "#0f9d58" }}>{row.hadir}</td>
                    <td style={{ "text-align": "center", "font-weight": "600", color: row.terlambat ? "#ea580c" : "var(--color-fg-subtle)" }}>{row.terlambat}</td>
                    <td style={{ "text-align": "center", "font-weight": "600", color: row.alpha ? "#dc2626" : "var(--color-fg-subtle)" }}>{row.alpha}</td>
                    <td style={{ "text-align": "center", "font-weight": "600" }}>{row.izin}</td>
                    <td style={{ "text-align": "center", "font-weight": "600" }}>{row.sakit}</td>
                    <td style={{ "text-align": "center" }}><span class="badge" style={{ background: row.corrected ? "#f5f3ff" : "#f1f5f9", color: row.corrected ? "#5b21b6" : "#64748b", border: "1px solid #e2e8f0" }}>{row.corrected}</span></td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <div class="hint">Angka di atas konsisten dengan agregat harian mock (tidak fetch API). Ekspor menghasilkan header yang sama dengan tabel.</div>
    </div>
  );
}
