import { createSignal, For, Show, createMemo } from "solid-js";
import { UserStatus } from "@attedance/shared";
import { mockEmployees } from "../mock/data";
import type { MockEmployee } from "../mock/data";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";

export default function Employees() {
  const [q, setQ] = createSignal("");
  const [inviteOpen, setInviteOpen] = createSignal(false);
  const [inviteName, setInviteName] = createSignal("");
  const [inviteEmail, setInviteEmail] = createSignal("");
  const [inviteErr, setInviteErr] = createSignal<string | null>(null);
  const [inviteOk, setInviteOk] = createSignal<string | null>(null);
  const [employees, setEmployees] = createSignal<MockEmployee[]>(mockEmployees.slice();

  const filtered = createMemo(() => {
    const term = q().trim().toLowerCase();
    if (!term) return employees();
    return employees().filter((e) => e.name.toLowerCase().includes(term) || e.email.toLowerCase().includes(term));
  });

  const doInvite = (e: Event) => {
    e.preventDefault();
    const name = inviteName().trim();
    const email = inviteEmail().trim();
    if (name.length < 2) { setInviteErr("Nama minimal 2 karakter."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setInviteErr("Format email tidak valid."); return; }
    if (employees().some((x) => x.email.toLowerCase() === email.toLowerCase())) { setInviteErr("Email sudah diundang di perusahaan ini."); return; }
    setEmployees((prev) => [{ id: `u_${Date.now()}`, name, email, status: UserStatus.Pending, avatar: name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(), joinedAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    setInviteErr(null);
    setInviteOk(`Undangan terkirim ke ${email} (mock). Status: pending.`);
    setInviteName(""); setInviteEmail("");
    setTimeout(() => { setInviteOk(null); setInviteOpen(false); }, 1200);
  };

  const toggleInactive = (id: string) => {
    setEmployees((prev) => prev.map((e) => e.id === id ? { ...e, status: e.status === UserStatus.Active ? UserStatus.Inactive : UserStatus.Active } : e));
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "10px", "align-items": "center", "justify-content": "space-between" }}>
        <div>
          <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Karyawan</h1>
          <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-04 — undang via email, status pending/aktif/nonaktif, pencarian, nonaktifkan (mock).</p>
        </div>
        <button class="btn btn-primary btn-sm" onClick={() => setInviteOpen(true)}>Undang karyawan</button>
      </div>

      <div class="card" style={{ padding: "14px", display: "flex", gap: "10px", "align-items": "center", "flex-wrap": "wrap" }}>
        <input class="input" style={{ "max-width": "360px" }} placeholder="Cari nama atau email..." value={q()} onInput={(e) => setQ(e.currentTarget.value)} />
        <span style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>{filtered().length} hasil</span>
      </div>

      <div class="card" style={{ overflow: "hidden" }}>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Karyawan</th><th>Email</th><th>Status</th><th>Bergabung</th><th></th></tr></thead>
            <tbody>
              <For each={filtered()} fallback={<tr><td colspan={5}><EmptyState title="Tidak ada karyawan" description={q().trim() ? `Tidak ada hasil untuk “${q().trim()}”.` : "Belum ada karyawan. Undang karyawan pertama Anda."} action={!q().trim() ? <button class="btn btn-primary btn-sm" onClick={() => setInviteOpen(true)}>Undang karyawan</button> : undefined} /></td></tr>}>
                {(emp) => (
                  <tr>
                    <td>
                      <div style={{ display: "flex", gap: "10px", "align-items": "center" }}>
                        <div style={{ width: "34px", height: "34px", "border-radius": "999px", background: "#e0e7ff", color: "#3730a3", display: "grid", "place-items": "center", "font-weight": "700", "font-size": "12px" }}>{emp.avatar}</div>
                        <span style={{ "font-weight": "600", "font-size": "13px" }}>{emp.name}</span>
                      </div>
                    </td>
                    <td style={{ color: "var(--color-fg-muted)", "font-size": "13px" }}>{emp.email}</td>
                    <td><Badge status={emp.status} /></td>
                    <td style={{ "font-size": "13px", color: "var(--color-fg-subtle)" }}>{emp.joinedAt}</td>
                    <td style={{ "text-align": "right" }}>
                      <Show when={emp.status !== UserStatus.Pending} fallback={<span style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>Menunggu accept</span>}>
                        <button class="btn btn-ghost btn-sm" onClick={() => toggleInactive(emp.id)}>{emp.status === UserStatus.Active ? "Nonaktifkan" : "Aktifkan"}</button>
                      </Show>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <Show when={inviteOpen()}>
        <div class="modal" role="dialog" aria-modal="true" aria-label="Undang karyawan">
          <div class="backdrop" onClick={() => setInviteOpen(false)} />
          <div class="modal-card" style={{ position: "relative", "z-index": "1" }}>
            <div style={{ padding: "18px", "border-bottom": "1px solid var(--color-border)", display: "flex", "align-items": "center", "justify-content": "space-between" }}>
              <h2 style={{ margin: "0", "font-size": "15px", "font-weight": "700" }}>Undang karyawan</h2>
              <button class="btn btn-ghost btn-icon" aria-label="Tutup" onClick={() => setInviteOpen(false)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            </div>
            <form onSubmit={doInvite} style={{ padding: "18px", display: "grid", gap: "12px" }}>
              <div>
                <label class="label" for="inv-name">Nama</label>
                <input id="inv-name" class="input" value={inviteName()} onInput={(e) => setInviteName(e.currentTarget.value)} placeholder="Nama lengkap" />
              </div>
              <div>
                <label class="label" for="inv-email">Email</label>
                <input id="inv-email" class="input" type="email" value={inviteEmail()} onInput={(e) => setInviteEmail(e.currentTarget.value)} placeholder="nama@perusahaan.id" />
              </div>
              <Show when={inviteErr()}><div role="alert" style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "10px 12px", "border-radius": "10px", "font-size": "13px" }}>{inviteErr()}</div></Show>
              <Show when={inviteOk()}><div role="status" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "10px 12px", "border-radius": "10px", "font-size": "13px" }}>{inviteOk()}</div></Show>
              <div style={{ display: "flex", gap: "8px", "justify-content": "flex-end", "margin-top": "4px" }}>
                <button type="button" class="btn btn-ghost btn-sm" onClick={() => setInviteOpen(false)}>Batal</button>
                <button type="submit" class="btn btn-primary btn-sm">Kirim undangan</button>
              </div>
              <div class="hint">Undangan berlaku 7 hari (mock). Karyawan accept via link token — di Fase 3 via email Resend.</div>
            </form>
          </div>
        </div>
      </Show>
    </div>
  );
}
