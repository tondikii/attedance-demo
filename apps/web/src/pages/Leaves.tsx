import { createSignal, createMemo, For, Show } from "solid-js";
import { LeaveStatus } from "@attedance/shared";
import { mockLeaves } from "../mock/data";
import type { MockLeave } from "../mock/data";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";

export default function Leaves() {
  const [filter, setFilter] = createSignal<string>("all");
  const [selected, setSelected] = createSignal<MockLeave | null>(null);
  const [note, setNote] = createSignal("");
  const [toast, setToast] = createSignal<string | null>(null);
  const [items, setItems] = createSignal<MockLeave[]>(mockLeaves.slice();

  const filtered = createMemo(() => filter() === "all" ? items() : items().filter((x) => x.status === filter()));

  const act = (action: "approve" | "reject") => {
    const cur = selected();
    if (!cur) return;
    setItems((prev) => prev.map((x) => x.id === cur.id ? { ...x, status: action === "approve" ? LeaveStatus.Approved : LeaveStatus.Rejected, approverNote: note().trim() || (action === "approve" ? "Disetujui" : "Ditolak") } : x));
    setToast(action === "approve" ? "Izin disetujui (mock) — rekap hari terkait akan jadi izin/sakit." : "Izin ditolak (mock).");
    setSelected(null); setNote("");
    setTimeout(() => setToast(null), 2200);
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "10px", "align-items": "center", "justify-content": "space-between" }}>
        <div>
          <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Izin & Sakit</h1>
          <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-09 — pending/approved/rejected, detail + approve/reject + catatan (mock).</p>
        </div>
        <div style={{ display: "flex", gap: "8px", "flex-wrap": "wrap" }}>
          <select class="select" value={filter()} onChange={(e) => setFilter(e.currentTarget.value)} style={{ "min-width": "160px" }}>
            <option value="all">Semua status</option>
            <option value={LeaveStatus.Pending}>Pending</option>
            <option value={LeaveStatus.Approved}>Disetujui</option>
            <option value={LeaveStatus.Rejected}>Ditolak</option>
          </select>
        </div>
      </div>

      <Show when={toast()}><div role="status" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "10px 12px", "border-radius": "10px", "font-size": "13px" }}>{toast()}</div></Show>

      <div class="card" style={{ overflow: "hidden" }}>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Karyawan</th><th>Jenis</th><th>Rentang</th><th>Alasan</th><th>Status</th><th></th></tr></thead>
            <tbody>
              <For each={filtered()} fallback={<tr><td colspan={6}><EmptyState title="Tidak ada pengajuan" description="Belum ada pengajuan izin/sakit untuk filter ini." /></td></tr>}>
                {(row) => (
                  <tr>
                    <td><div style={{ "font-weight": "600", "font-size": "13px" }}>{row.employeeName}</div><div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{row.email}</div></td>
                    <td><Badge status={row.type} label={row.type === "leave" ? "Izin" : "Sakit"} /></td>
                    <td style={{ "font-size": "13px", "white-space": "nowrap" }}>{row.startDate} → {row.endDate}</td>
                    <td style={{ "font-size": "13px", color: "var(--color-fg-muted)", "max-width": "280px", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>{row.reason}</td>
                    <td><Badge status={row.status} /></td>
                    <td style={{ "text-align": "right" }}><button class="btn btn-ghost btn-sm" onClick={() => { setSelected(row); setNote(row.approverNote ?? ""); }}>Detail</button></td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <Show when={selected()}>
        <div class="modal" role="dialog" aria-modal="true" aria-label="Detail izin">
          <div class="backdrop" onClick={() => setSelected(null)} />
          <div class="modal-card" style={{ position: "relative", "z-index": "1" }}>
            <div style={{ padding: "18px", "border-bottom": "1px solid var(--color-border)", display: "flex", "align-items": "center", "justify-content": "space-between" }}>
              <h2 style={{ margin: "0", "font-size": "15px", "font-weight": "700" }}>Detail pengajuan</h2>
              <button class="btn btn-ghost btn-icon" aria-label="Tutup" onClick={() => setSelected(null)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            </div>
            <div style={{ padding: "18px", display: "grid", gap: "12px" }}>
              <div style={{ display: "grid", gap: "4px", "font-size": "13px" }}>
                <div><strong>{selected()!.employeeName}</strong> • {selected()!.email}</div>
                <div>Jenis: {selected()!.type === "leave" ? "Izin" : "Sakit"} • {selected()!.startDate} → {selected()!.endDate}</div>
                <div>Alasan: {selected()!.reason}</div>
                <div>Status: <Badge status={selected()!.status} /></div>
                <Show when={selected()!.approverNote}><div style={{ color: "var(--color-fg-muted)" }}>Catatan approver: {selected()!.approverNote}</div></Show>
              </div>
              <div>
                <label class="label" for="lv-note">Catatan (opsional)</label>
                <textarea id="lv-note" class="textarea" rows={3} value={note()} onInput={(e) => setNote(e.currentTarget.value)} placeholder="Tambahkan catatan untuk karyawan..." />
              </div>
              <Show when={selected()!.status === LeaveStatus.Pending} fallback={<div class="hint">Pengajuan ini sudah diproses — tidak bisa diubah lagi (mock).</div>}>
                <div style={{ display: "flex", gap: "8px", "justify-content": "flex-end" }}>
                  <button class="btn btn-ghost btn-sm" onClick={() => act("reject")}>Tolak</button>
                  <button class="btn btn-primary btn-sm" onClick={() => act("approve")}>Setujui</button>
                </div>
              </Show>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}
