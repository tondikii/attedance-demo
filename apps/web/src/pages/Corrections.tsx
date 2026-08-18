import { createSignal, createMemo, For, Show } from "solid-js";
import { CorrectionStatus } from "@attedance/shared";
import { mockCorrections } from "../mock/data";
import type { MockCorrection } from "../mock/data";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";

const kindLabel: Record<string, string> = {
  forgot_in: "Lupa clock-in",
  forgot_out: "Lupa clock-out",
  gps_fail: "GPS gagal",
  wrong_time: "Salah jam",
  other: "Lainnya",
};

export default function Corrections() {
  const [filter, setFilter] = createSignal<string>("all");
  const [selected, setSelected] = createSignal<MockCorrection | null>(null);
  const [note, setNote] = createSignal("");
  const [toast, setToast] = createSignal<string | null>(null);
  const [items, setItems] = createSignal<MockCorrection[]>(mockCorrections.slice();

  const filtered = createMemo(() => filter() === "all" ? items() : items().filter((x) => x.status === filter()));

  const act = (action: "approve" | "reject") => {
    const cur = selected();
    if (!cur) return;
    setItems((prev) => prev.map((x) => x.id === cur.id ? { ...x, status: action === "approve" ? CorrectionStatus.Approved : CorrectionStatus.Rejected, approverNote: note().trim() || (action === "approve" ? "Disetujui — data kehadiran diperbarui + audit trail" : "Ditolak") } : x));
    setToast(action === "approve" ? "Koreksi disetujui — kehadiran diperbarui & jejak audit disimpan (mock)." : "Koreksi ditolak (mock).");
    setSelected(null); setNote("");
    setTimeout(() => setToast(null), 2400);
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "10px", "align-items": "center", "justify-content": "space-between" }}>
        <div>
          <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Koreksi Kehadiran</h1>
          <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-10 — pending/approved/rejected, detail + approve/reject + catatan (mock).</p>
        </div>
        <select class="select" value={filter()} onChange={(e) => setFilter(e.currentTarget.value)} style={{ "min-width": "160px" }}>
          <option value="all">Semua status</option>
          <option value={CorrectionStatus.Pending}>Pending</option>
          <option value={CorrectionStatus.Approved}>Disetujui</option>
          <option value={CorrectionStatus.Rejected}>Ditolak</option>
        </select>
      </div>

      <Show when={toast()}><div role="status" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "10px 12px", "border-radius": "10px", "font-size": "13px" }}>{toast()}</div></Show>

      <div class="card" style={{ overflow: "hidden" }}>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Karyawan</th><th>Tanggal</th><th>Jenis</th><th>Alasan</th><th>Status</th><th></th></tr></thead>
            <tbody>
              <For each={filtered()} fallback={<tr><td colspan={6}><EmptyState title="Tidak ada pengajuan koreksi" description="Belum ada pengajuan koreksi untuk filter ini." /></td></tr>}>
                {(row) => (
                  <tr>
                    <td><div style={{ "font-weight": "600", "font-size": "13px" }}>{row.employeeName}</div><div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{row.email}</div></td>
                    <td style={{ "font-size": "13px", "white-space": "nowrap" }}>{row.date}</td>
                    <td><span class="badge" style={{ background: "#f5f3ff", color: "#5b21b6", border: "1px solid #ddd6fe" }}>{kindLabel[row.kind] ?? row.kind}</span></td>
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
        <div class="modal" role="dialog" aria-modal="true" aria-label="Detail koreksi">
          <div class="backdrop" onClick={() => setSelected(null)} />
          <div class="modal-card" style={{ position: "relative", "z-index": "1" }}>
            <div style={{ padding: "18px", "border-bottom": "1px solid var(--color-border)", display: "flex", "align-items": "center", "justify-content": "space-between" }}>
              <h2 style={{ margin: "0", "font-size": "15px", "font-weight": "700" }}>Detail koreksi</h2>
              <button class="btn btn-ghost btn-icon" aria-label="Tutup" onClick={() => setSelected(null)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            </div>
            <div style={{ padding: "18px", display: "grid", gap: "12px" }}>
              <div style={{ display: "grid", gap: "4px", "font-size": "13px" }}>
                <div><strong>{selected()!.employeeName}</strong> • {selected()!.email}</div>
                <div>Tanggal: {selected()!.date} • Jenis: {kindLabel[selected()!.kind] ?? selected()!.kind}</div>
                <div>Alasan: {selected()!.reason}</div>
                <div>Status: <Badge status={selected()!.status} /></div>
                <Show when={selected()!.approverNote}><div style={{ color: "var(--color-fg-muted)" }}>Catatan: {selected()!.approverNote}</div></Show>
              </div>
              <div>
                <label class="label" for="cr-note">Catatan approver</label>
                <textarea id="cr-note" class="textarea" rows={3} value={note()} onInput={(e) => setNote(e.currentTarget.value)} placeholder="Tambahkan catatan..." />
              </div>
              <Show when={selected()!.status === CorrectionStatus.Pending} fallback={<div class="hint">Sudah diproses — tidak bisa diubah lagi (mock).</div>}>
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
