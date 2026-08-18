import { createSignal, Show } from "solid-js";
import { RADIUS_MIN_M, RADIUS_MAX_M, GRACE_MIN_MINUTES, GRACE_MAX_MINUTES } from "@attedance/shared";
import { mockCompany } from "../mock/data";
import { MapPin } from "../components/MapPin";

export default function CompanySettings() {
  const [name, setName] = createSignal(mockCompany.name);
  const [address, setAddress] = createSignal(mockCompany.address);
  const [pin, setPin] = createSignal({ lat: mockCompany.lat, lng: mockCompany.lng });
  const [radiusM, setRadiusM] = createSignal(mockCompany.radiusM);
  const [scheduleIn, setScheduleIn] = createSignal(mockCompany.scheduleIn);
  const [scheduleOut, setScheduleOut] = createSignal(mockCompany.scheduleOut);
  const [grace, setGrace] = createSignal(mockCompany.graceMinutes);
  const [saved, setSaved] = createSignal<string | null>(null);

  const saveProfile = (e: Event) => {
    e.preventDefault();
    if (!name().trim() || name().trim().length < 2) return;
    setSaved("Profil perusahaan disimpan (mock).");
    setTimeout(() => setSaved(null), 2200);
  };
  const saveLocation = () => {
    setSaved(`Lokasi disimpan: ${pin().lat.toFixed(5)}, ${pin().lng.toFixed(5)} • Radius ${radiusM()} m (mock).`);
    setTimeout(() => setSaved(null), 2200);
  };
  const saveSchedule = (e: Event) => {
    e.preventDefault();
    if (scheduleOut() <= scheduleIn()) {
      setSaved("Jam pulang harus setelah jam masuk.");
      setTimeout(() => setSaved(null), 2500);
      return;
    }
    setSaved(`Jadwal disimpan: ${scheduleIn()}–${scheduleOut()} • Grace ${grace()} menit (mock).`);
    setTimeout(() => setSaved(null), 2200);
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div>
        <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Pengaturan Perusahaan</h1>
        <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-01 • F-02 • F-03 — semua aksi mock, validasi pakai konstanta dari <code style={{ background: "#f1f5f9", padding: "1px 6px", "border-radius": "6px" }}>@attedance/shared</code>.</p>
      </div>

      <Show when={saved()}>
        <div role="status" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "10px 12px", "border-radius": "10px", "font-size": "13px" }}>{saved()}</div>
      </Show>

      <div class="card" style={{ padding: "18px" }}>
        <h2 style={{ margin: "0 0 12px", "font-size": "14px", "font-weight": "700" }}>Profil perusahaan (F-01)</h2>
        <form onSubmit={saveProfile} style={{ display: "grid", gap: "12px" }}>
          <div>
            <label class="label" for="co-name">Nama perusahaan</label>
            <input id="co-name" class="input" value={name()} onInput={(e) => setName(e.currentTarget.value)} placeholder="PT ..." />
            <Show when={!name().trim() || name().trim().length < 2}><div class="error-text">Minimal 2 karakter.</div></Show>
          </div>
          <div>
            <label class="label" for="co-addr">Alamat</label>
            <textarea id="co-addr" class="textarea" rows={2} value={address()} onInput={(e) => setAddress(e.currentTarget.value)} placeholder="Jl. ..." />
            <div class="hint">Alamat tampil di profil & rekap.</div>
          </div>
          <div style={{ display: "flex", "justify-content": "flex-end" }}><button type="submit" class="btn btn-primary btn-sm">Simpan profil</button></div>
        </form>
      </div>

      <div class="card" style={{ padding: "18px" }}>
        <h2 style={{ margin: "0 0 8px", "font-size": "14px", "font-weight": "700" }}>Lokasi kantor & radius (F-02)</h2>
        <p style={{ margin: "0 0 12px", "font-size": "13px", color: "var(--color-fg-muted)", "line-height": "1.6" }}>
          Geser pin atau klik peta untuk pindah titik. Radius {RADIUS_MIN_M}–{RADIUS_MAX_M} m — nilai dari <code style={{ background: "#f1f5f9", padding: "1px 6px", "border-radius": "6px" }}>constants.ts</code>.
        </p>
        <MapPin value={pin()} radiusM={radiusM()} onChange={setPin} />
        <div style={{ display: "grid", gap: "10px", "margin-top": "14px" }}>
          <div style={{ display: "grid", gap: "8px", "grid-template-columns": "1fr 1fr", "align-items": "end" }}>
            <div>
              <label class="label">Latitude</label>
              <input class="input" type="number" step="0.00001" value={pin().lat} onInput={(e) => setPin({ lat: Number(e.currentTarget.value), lng: pin().lng })} />
            </div>
            <div>
              <label class="label">Longitude</label>
              <input class="input" type="number" step="0.00001" value={pin().lng} onInput={(e) => setPin({ lat: pin().lat, lng: Number(e.currentTarget.value) })} />
            </div>
          </div>
          <div>
            <label class="label">Radius: {radiusM()} m</label>
            <input type="range" min={RADIUS_MIN_M} max={RADIUS_MAX_M} step={10} value={radiusM()} onInput={(e) => setRadiusM(Number(e.currentTarget.value))} style={{ width: "100%", "accent-color": "var(--color-primary)" }} />
            <div style={{ display: "flex", "justify-content": "space-between", "font-size": "11px", color: "var(--color-fg-subtle)" }}><span>{RADIUS_MIN_M} m</span><span>{RADIUS_MAX_M} m</span></div>
            <Show when={radiusM() < RADIUS_MIN_M || radiusM() > RADIUS_MAX_M}><div class="error-text">Radius harus {RADIUS_MIN_M}–{RADIUS_MAX_M} m.</div></Show>
          </div>
          <div style={{ display: "flex", "justify-content": "flex-end" }}><button type="button" class="btn btn-primary btn-sm" onClick={saveLocation}>Simpan lokasi</button></div>
        </div>
      </div>

      <div class="card" style={{ padding: "18px" }}>
        <h2 style={{ margin: "0 0 8px", "font-size": "14px", "font-weight": "700" }}>Jadwal & grace period (F-03)</h2>
        <p style={{ margin: "0 0 12px", "font-size": "13px", color: "var(--color-fg-muted)" }}>Satu jadwal untuk semua karyawan. Jam pulang harus setelah jam masuk. Grace {GRACE_MIN_MINUTES}–{GRACE_MAX_MINUTES} menit.</p>
        <form onSubmit={saveSchedule} style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "grid", gap: "12px", "grid-template-columns": "1fr 1fr 1fr" }} class="sched-grid">
            <div>
              <label class="label" for="s-in">Jam masuk</label>
              <input id="s-in" class="input" type="time" value={scheduleIn()} onInput={(e) => setScheduleIn(e.currentTarget.value)} />
            </div>
            <div>
              <label class="label" for="s-out">Jam pulang</label>
              <input id="s-out" class="input" type="time" value={scheduleOut()} onInput={(e) => setScheduleOut(e.currentTarget.value)} />
            </div>
            <div>
              <label class="label" for="s-grace">Grace (menit)</label>
              <input id="s-grace" class="input" type="number" min={GRACE_MIN_MINUTES} max={GRACE_MAX_MINUTES} value={grace()} onInput={(e) => setGrace(Number(e.currentTarget.value))} />
            </div>
          </div>
          <Show when={scheduleOut() <= scheduleIn()}><div class="error-text">Jam pulang harus setelah jam masuk.</div></Show>
          <Show when={grace() < GRACE_MIN_MINUTES || grace() > GRACE_MAX_MINUTES}><div class="error-text">Grace harus {GRACE_MIN_MINUTES}–{GRACE_MAX_MINUTES} menit.</div></Show>
          <div class="hint">Contoh: masuk 09:00 grace 15 → sampai 09:15 masih tepat waktu, lewat itu terlambat. Perubahan hanya untuk hari berikutnya (tidak retroaktif).</div>
          <div style={{ display: "flex", "justify-content": "flex-end" }}><button type="submit" class="btn btn-primary btn-sm">Simpan jadwal</button></div>
        </form>
      </div>

      <style>{`@media(max-width:700px){ .sched-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
