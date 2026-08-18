import type { Component } from "solid-js";
import { mockCompany } from "../mock/data";

function daysLeft(endsAt: string): number {
  const diff = new Date(endsAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

export const TrialBanner: Component = () => {
  const d = daysLeft(mockCompany.trialEndsAt);
  if (mockCompany.trialExpired) {
    return (
      <div style={{ background: "#7f1d1d", color: "white", padding: "10px 16px", display: "flex", "align-items": "center", "justify-content": "center", gap: "10px", "font-size": "13px", "font-weight": "600" }}>
        <span>Trial habis — akses dibatasi. Silakan berlangganan untuk melanjutkan operasional.</span>
        <a href="/billing" class="btn btn-sm" style={{ background: "white", color: "#7f1d1d", "border-radius": "999px", padding: "6px 12px", "font-weight": "800" }}>Lihat Paket</a>
      </div>
    );
  }
  return (
    <div class="trial-banner" role="status" aria-live="polite">
      <span style={{ display: "inline-flex", "align-items": "center", gap: "8px" }}>
        <span style={{ width: "8px", height: "8px", "border-radius": "999px", background: "white", opacity: "0.9", display: "inline-block" }} />
        Trial aktif — Sisa {d} hari. Nikmati semua fitur penuh.
      </span>
      <a href="/billing" style={{ background: "white", color: "#1e293b", "border-radius": "999px", padding: "6px 12px", "font-size": "12px", "font-weight": "800" }}>Lihat Paket</a>
    </div>
  );
};
