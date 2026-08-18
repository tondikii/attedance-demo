import { createSignal, createMemo, For, Show } from "solid-js";
import { AttendanceStatus } from "@attedance/shared";
import { mockAttendanceDaily } from "../mock/data";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { downloadTextFile, buildDailyCsv } from "../lib/csv";

const allStatuses = [AttendanceStatus.OnTime, AttendanceStatus.Late, AttendanceStatus.Alpha, AttendanceStatus.Leave, AttendanceStatus.Sick, AttendanceStatus.Corrected] as const;

export default function Daily() {
  const [date, setDate] = createSignal("2026-08-17");
  const [status, setStatus] = createSignal<string>("all");
  const [q, setQ] = createSignal("");

  const filtered = createMemo(() => {
    const term = q().trim().toLowerCase();
    return mockAttendanceDaily.filter((r) => {
      if (r.date !== date()) return false;
      if (status() !== "all" && r.status !== status()) return false;
      if (term && !r.employeeName.toLowerCase().includes(term) && !r.email.toLowerCase().includes(term)) return false;
      return true;
    });
  });

  const exportCsv = () => {
    const rows = filtered().map((r) => ({ date: r.date, name: r.employeeName, email: r.email, clockIn: r.clockIn ?? "-", clockOut: r.clockOut ?? "-", status: r.status, note: r.note ?? "" }));
    const csv = buildDailyCsv(rows.length ? rows : [{ date: date(), name: "-", email: "-", clockIn: "-", clockOut: "-", status: "-", note: "Tidak ada data — header tetap diekspor" }]);
    downloadTextFile(`attedance-daily-${date()}.csv`, "text/csv;charset=utf-8", csv);
  };
  const exportXlsx = () => {
    // mock xlsx: actually CSV with xlsx extension + correct header note so valid for preview
    const rows = filtered().map((r) => ({ date: r.date, name: r.employeeName, email: r.email, clockIn: r.clockIn ?? "-", clockOut: r.clockOut ?? "-", status: r.status, note: r.note ?? "" }));
    const csv = buildDailyCsv(rows.length ? rows : [{ date: date(), name: "-", email: "-", clockIn: "-", clockOut: "-", status: "-", note: "Tidak ada data — header tetap diekspor" }]);
    downloadTextFile(`attedance-daily-${date()}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv);
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "10px", "align-items": "center", "justify-content": "space-between" }}>
        <div>
          <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Kehadiran Harian</h1>
          <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-11 — filter tanggal/status/cari, badge on_time/late/alpha/leave/sick/corrected (mock).</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button class="btn btn-ghost btn-sm" onClick={exportCsv}>Ekspor CSV</button>
          <button class="btn btn-primary btn-sm" onClick={exportXlsx}>Ekspor XLSX</button>
        </div>
      </div>

      <div class="card" style={{ padding: "14px", display: "flex", gap: "10px", "flex-wrap": "wrap", "align-items": "end" }}>
        <div>
          <label class="label" for="f-date">Tanggal</label>
          <input id="f-date" class="input" type="date" value={date()} onInput={(e) => setDate(e.currentTarget.value)} style={{ "min-width": "160px" }} />
        </div>
        <div>
          <label class="label" for="f-status">Status</label>
          <select id="f-status" class="select" value={status()} onChange={(e) => setStatus(e.currentTarget.value)} style={{ "min-width": "160px" }}>
            <option value="all">Semua status</option>
            <For each={allStatuses}>{(s) => <option value={s}>{s}</option>}</For>
          </select>
        </div>
        <div style={{ flex: "1", "min-width": "180px" }}>
          <label class="label" for="f-q">Cari</label>
          <input id="f-q" class="input" placeholder="Nama atau email..." value={q()} onInput={(e) => setQ(e.currentTarget.value)} />
        </div>
        <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)", padding: "0 0 9px" }}>{filtered().length} baris</div>
      </div>

      <div class="card" style={{ overflow: "hidden" }}>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tanggal</th><th>Karyawan</th><th>Jam In</th><th>Jam Out</th><th>Status</th><th>Keterangan</th></tr></thead>
            <tbody>
              <For each={filtered()} fallback={<tr><td colspan={6}><EmptyState title="Tidak ada data" description="Coba ubah filter tanggal/status atau kata kunci pencarian." /></td></tr>}>
                {(row) => (
                  <tr>
                    <td style={{ "font-size": "13px", "white-space": "nowrap" }}>{row.date}</td>
                    <td>
                      <div style={{ "font-weight": "600", "font-size": "13px" }}>{row.employeeName}</div>
                      <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{row.email}</div>
                    </td>
                    <td style={{ "font-size": "13px", "white-space": "nowrap" }}>{row.clockIn ?? "—"}</td>
                    <td style={{ "font-size": "13px", "white-space": "nowrap" }}>{row.clockOut ?? "—"}</td>
                    <td><Badge status={row.status} /></td>
                    <td style={{ "font-size": "13px", color: "var(--color-fg-muted)" }}>{row.note ?? "—"}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <Show when={filtered().length === 0}>
        <div style={{ display: "flex", gap: "8px" }}>
          <button class="btn btn-ghost btn-sm" onClick={exportCsv}>Ekspor CSV (header saja)</button>
          <button class="btn btn-ghost btn-sm" onClick={exportXlsx}>Ekspor XLSX (header saja)</button>
        </div>
      </Show>
    </div>
  );
}
