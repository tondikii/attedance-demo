/**
 * Company settings (F-01..F-03, mock).
 * - Company profile: name + address form.
 * - Location: Leaflet MapPin + radius slider 50–500m (from shared constants).
 * - Schedule: jam masuk / jam pulang + grace period 0–60 (from shared constants).
 * All saves are local (mock) with a success toast.
 */

import {
  GRACE_DEFAULT_MINUTES,
  GRACE_MAX_MINUTES,
  GRACE_MIN_MINUTES,
  RADIUS_MAX_M,
  RADIUS_MIN_M,
} from "@attedance/shared";
import { Show, createSignal } from "solid-js";
import { MapPin } from "../components/MapPin";
import { FadeIn } from "../components/motion";
import { showToast } from "../components/toast";
import { mockCompany } from "../mock/data";

export default function CompanySettings() {
  const [name, setName] = createSignal(mockCompany.name);
  const [address, setAddress] = createSignal(mockCompany.address);
  const [lat, setLat] = createSignal(mockCompany.lat);
  const [lng, setLng] = createSignal(mockCompany.lng);
  const [radiusM, setRadiusM] = createSignal(mockCompany.radiusM);
  const [scheduleIn, setScheduleIn] = createSignal(mockCompany.scheduleIn);
  const [scheduleOut, setScheduleOut] = createSignal(mockCompany.scheduleOut);
  const [graceMinutes, setGraceMinutes] = createSignal(mockCompany.graceMinutes);
  const [nameError, setNameError] = createSignal<string | null>(null);
  const [addressError, setAddressError] = createSignal<string | null>(null);
  const [scheduleError, setScheduleError] = createSignal<string | null>(null);

  function saveProfile(event: Event): void {
    event.preventDefault();
    let valid = true;
    if (name().trim().length < 2) {
      setNameError("Nama perusahaan minimal 2 karakter");
      valid = false;
    } else {
      setNameError(null);
    }
    if (!address().trim()) {
      setAddressError("Alamat wajib diisi");
      valid = false;
    } else {
      setAddressError(null);
    }
    if (!valid) return;

    mockCompany.name = name().trim();
    mockCompany.address = address().trim();
    showToast("Profil perusahaan berhasil disimpan");
  }

  function saveSchedule(event: Event): void {
    event.preventDefault();
    if (scheduleOut() <= scheduleIn()) {
      setScheduleError("Jam pulang harus setelah jam masuk");
      return;
    }
    setScheduleError(null);
    mockCompany.scheduleIn = scheduleIn();
    mockCompany.scheduleOut = scheduleOut();
    mockCompany.graceMinutes = graceMinutes();
    showToast("Jadwal kerja berhasil disimpan");
  }

  function saveLocation(event: Event): void {
    event.preventDefault();
    mockCompany.lat = lat();
    mockCompany.lng = lng();
    mockCompany.radiusM = radiusM();
    showToast("Lokasi kantor berhasil disimpan");
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Pengaturan Perusahaan</h1>
          <p class="page-subtitle">Profil, lokasi kantor, jadwal kerja, dan toleransi keterlambatan</p>
        </div>
      </div>

      {/* F-01: Company profile */}
      <section class="card mb-lg">
        <h2 class="card-title">Profil Perusahaan</h2>
        <form onSubmit={saveProfile} novalidate>
          <div class="field">
            <label class="label" for="set-name">Nama perusahaan</label>
            <input
              id="set-name"
              class="input"
              type="text"
              value={name()}
              onInput={(e) => setName(e.currentTarget.value)}
              aria-invalid={nameError() ? "true" : undefined}
            />
            <Show when={nameError()}>
              <span class="error-text">{nameError()}</span>
            </Show>
          </div>
          <div class="field">
            <label class="label" for="set-address">Alamat</label>
            <input
              id="set-address"
              class="input"
              type="text"
              value={address()}
              onInput={(e) => setAddress(e.currentTarget.value)}
              aria-invalid={addressError() ? "true" : undefined}
            />
            <Show when={addressError()}>
              <span class="error-text">{addressError()}</span>
            </Show>
          </div>
          <button type="submit" class="btn btn-primary">Simpan Profil</button>
        </form>
      </section>

      {/* F-02: Location & radius */}
      <section class="card mb-lg">
        <h2 class="card-title">Lokasi Kantor &amp; Radius</h2>
        <p class="hint mb-md">
          Seret pin untuk mengatur titik lokasi kantor. Radius valid antara {RADIUS_MIN_M}–{RADIUS_MAX_M} meter.
        </p>
        <form onSubmit={saveLocation} novalidate>
          <div class="map-shell">
            <MapPin
              lat={lat()}
              lng={lng()}
              radiusM={radiusM()}
              onPositionChange={(nextLat, nextLng) => {
                setLat(nextLat);
                setLng(nextLng);
              }}
            />
            <div class="map-panel">
              <div class="field">
                <label class="label" for="set-radius">Radius ({radiusM()} m)</label>
                <input
                  id="set-radius"
                  class="input"
                  type="range"
                  min={RADIUS_MIN_M}
                  max={RADIUS_MAX_M}
                  step={10}
                  value={radiusM()}
                  onInput={(e) => setRadiusM(Number(e.currentTarget.value))}
                />
                <div style={{ display: "flex", "justify-content": "space-between", "font-size": "0.75rem", color: "var(--color-muted-foreground)" }}>
                  <span>{RADIUS_MIN_M} m</span>
                  <span>{RADIUS_MAX_M} m</span>
                </div>
                <div class="mt-sm">
                  <span class="radius-value">{radiusM()}</span>
                  <span class="hint"> meter</span>
                </div>
              </div>
              <div class="field" style={{ "margin-bottom": 0 }}>
                <label class="label" for="set-lat">Koordinat</label>
                <div class="form-row">
                  <input
                    id="set-lat"
                    class="input"
                    type="number"
                    step="0.000001"
                    value={lat()}
                    onInput={(e) => setLat(Number(e.currentTarget.value))}
                    aria-label="Latitude"
                  />
                  <input
                    id="set-lng"
                    class="input"
                    type="number"
                    step="0.000001"
                    value={lng()}
                    onInput={(e) => setLng(Number(e.currentTarget.value))}
                    aria-label="Longitude"
                  />
                </div>
                <span class="hint">Latitude · Longitude</span>
              </div>
            </div>
          </div>
          <div class="mt-md">
            <button type="submit" class="btn btn-primary">Simpan Lokasi</button>
          </div>
        </form>
      </section>

      {/* F-03: Schedule & grace */}
      <section class="card">
        <h2 class="card-title">Jadwal Kerja &amp; Grace Period</h2>
        <p class="hint mb-md">
          Berlaku untuk semua karyawan. Perubahan hanya berlaku untuk kehadiran setelah perubahan (tidak retroaktif).
        </p>
        <form onSubmit={saveSchedule} novalidate>
          <div class="form-row">
            <div class="field">
              <label class="label" for="set-in">Jam masuk</label>
              <input
                id="set-in"
                class="input"
                type="time"
                value={scheduleIn()}
                onInput={(e) => setScheduleIn(e.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="label" for="set-out">Jam pulang</label>
              <input
                id="set-out"
                class="input"
                type="time"
                value={scheduleOut()}
                onInput={(e) => setScheduleOut(e.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="label" for="set-grace">Grace period ({graceMinutes()} menit)</label>
              <input
                id="set-grace"
                class="input"
                type="number"
                min={GRACE_MIN_MINUTES}
                max={GRACE_MAX_MINUTES}
                value={graceMinutes()}
                onInput={(e) => setGraceMinutes(Math.max(GRACE_MIN_MINUTES, Math.min(GRACE_MAX_MINUTES, Number(e.currentTarget.value))))}
              />
              <span class="hint">
                Toleransi keterlambatan {GRACE_MIN_MINUTES}–{GRACE_MAX_MINUTES} menit. Contoh: masuk 09:00, grace{" "}
                {GRACE_DEFAULT_MINUTES} → hingga 09:{String(GRACE_DEFAULT_MINUTES).padStart(2, "0")} masih tepat waktu.
              </span>
            </div>
          </div>
          <Show when={scheduleError()}>
            <p class="error-text mb-sm">{scheduleError()}</p>
          </Show>
          <button type="submit" class="btn btn-primary">Simpan Jadwal</button>
        </form>
      </section>
    </FadeIn>
  );
}
