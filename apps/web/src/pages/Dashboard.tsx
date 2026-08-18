import { For } from "solid-js";
import { Badge } from "../components/Badge";
import { mockAttendanceDaily, mockEmployees } from "../mock/data";
import { A } from "@solidjs/router";

function StatCard(props: { label: string; value: number | string; sub?: string; accent?: string }) {
  return (
    <div class="card" style={{ padding: "16px", display: "flex", "flex-direction": "column", gap: "6px" }}>
      <div style={{ "font-size": "12px", "font-weight": "700", "letter-spacing": "0.04em", "text-transform": "uppercase", color: "var(--color-fg-subtle)" }}>{props.label}</div>
      <div style={{ "font-size": "28px", "font-weight": "800", "letter-spacing": "-0.03em", color: props.accent ?? "var(--color-fg)" }}>{props.value}</div>
      {props.sub && <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{props.sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const total = mockEmployees.filter((e) => e.status !== "inactive").length; // exclude inactive from total for display
  const totalAll = mockEmployees.length;
  const present = mockAttendanceDaily.filter((r) => r.clockIn).length;
  const notYet = mockAttendanceDaily.filter((r) => !r.clockIn && r.status !== "leave" && r.status !== "sick").length;
  const late = mockAttendanceDaily.filter((r) => r.status === "late").length;
  const izin = mockAttendanceDaily.filter((r) => r.status === "leave" || r.status === "sick").length;
  const alpha = mockAttendanceDaily.filter((r) => r.status === "alpha").length;

  const belumAbsen = mockAttendanceDaily.filter((r) => !r.clockIn && r.status === "alpha");
  const terlambat = mockAttendanceDaily.filter((r) => r.status === "late");

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "10px", "align-items": "center", "justify-content": "space-between" }}>
        <div>
          <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Dashboard ringkas — Hari ini</h1>
          <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>17 Agustus 2026 • Jadwal 09:00–17:00 • Grace 15 menit • Mock data</p>
        </div>
        <A href="/attendance/daily" class="btn btn-ghost btn-sm">Lihat harian →</A>
      </div>

      <div class="grid-cards cols-6" style={{ gap: "12px" }}>
        <StatCard label="Total karyawan" value={totalAll} sub={`${total} aktif • 1 nonaktif`} />
        <StatCard label="Sudah absen" value={present} sub="Termasuk tepat waktu & terlambat" accent="#0f9d58" />
        <StatCard label="Belum absen" value={notYet} sub="Perlu ditindaklanjuti" accent="#d97706" />
        <StatCard label="Terlambat" value={late} sub="Lewat 09:15" accent="#ea580c" />
        <StatCard label="Izin / Sakit" value={izin} sub="Approved hari ini" accent="#2563eb" />
        <StatCard label="Alpha" value={alpha} sub="Tanpa absen & tanpa izin" accent="#dc2626" />
      </div>

      <div style={{ display: "grid", gap: "14px", "grid-template-columns": "1fr 1fr" }} class="dash-lists">
        <div class="card" style={{ padding: "16px" }}>
          <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "12px" }}>
            <h2 style={{ margin: "0", "font-size": "14px", "font-weight": "700" }}>Belum absen</h2>
            <Badge status="alpha" label={`${belumAbsen.length} orang`} />
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            <For each={belumAbsen} fallback={<div style={{ "font-size": "13px", color: "var(--color-fg-subtle)", padding: "12px", "text-align": "center", background: "#f8fafc", "border-radius": "10px" }}>Semua sudah absen — bagus!</div>}>
              {(row) => (
                <div style={{ display: "flex", "align-items": "center", gap: "10px", padding: "10px 12px", "border-radius": "10px", border: "1px solid #f1f5f9", background: "white" }}>
                  <div style={{ width: "32px", height: "32px", "border-radius": "999px", background: "#fee2e2", color: "#991b1b", display: "grid", "place-items": "center", "font-weight": "700", "font-size": "12px" }}>{row.employeeName.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
                  <div style={{ flex: "1", "min-width": "0" }}>
                    <div style={{ "font-weight": "600", "font-size": "13px" }}>{row.employeeName}</div>
                    <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{row.email}</div>
                  </div>
                  <Badge status="alpha" />
                </div>
              )}
            </For>
          </div>
        </div>

        <div class="card" style={{ padding: "16px" }}>
          <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "12px" }}>
            <h2 style={{ margin: "0", "font-size": "14px", "font-weight": "700" }}>Terlambat hari ini</h2>
            <Badge status="late" label={`${terlambat.length} orang`} />
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            <For each={terlambat} fallback={<div style={{ "font-size": "13px", color: "var(--color-fg-subtle)", padding: "12px", "text-align": "center", background: "#f8fafc", "border-radius": "10px" }}>Tidak ada yang terlambat hari ini 🎉</div>}>
              {(row) => (
                <div style={{ display: "flex", "align-items": "center", gap: "10px", padding: "10px 12px", "border-radius": "10px", border: "1px solid #fffbeb", background: "#fffbeb" }}>
                  <div style={{ width: "32px", height: "32px", "border-radius": "999px", background: "#fef3c7", color: "#92400e", display: "grid", "place-items": "center", "font-weight": "700", "font-size": "12px" }}>{row.employeeName.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
                  <div style={{ flex: "1", "min-width": "0" }}>
                    <div style={{ "font-weight": "600", "font-size": "13px" }}>{row.employeeName} • {row.clockIn ?? "—"}</div>
                    <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{row.note ?? "Terlambat"}</div>
                  </div>
                  <Badge status="late" />
                </div>
              )}
            </For>
          </div>
        </div>
      </div>

      <style>{`@media(max-width: 800px){ .dash-lists{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
