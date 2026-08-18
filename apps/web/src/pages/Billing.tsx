import { createSignal, For, Show } from "solid-js";
import { PRICING_PLANS } from "@attedance/shared";
import { mockCompany } from "../mock/data";

function daysLeft(endsAt: string): number {
  return Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000)));
}

export default function Billing() {
  const [expired, setExpired] = createSignal(mockCompany.trialExpired);
  const [checkoutOk, setCheckoutOk] = createSignal<string | null>(null);
  const d = daysLeft(mockCompany.trialEndsAt);

  const checkout = (planId: string) => {
    setCheckoutOk(`Checkout ${planId} (mock) — Snap Midtrans akan terbuka di Fase 3. Trial diperpanjang 30 hari (mock).`);
    setExpired(false);
    setTimeout(() => setCheckoutOk(null), 3000);
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div>
        <h1 style={{ margin: "0", "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>Tagihan & Paket</h1>
        <p style={{ margin: "4px 0 0", "font-size": "13px", color: "var(--color-fg-muted)" }}>F-13 — paket dari <code style={{ background: "#f1f5f9", padding: "1px 6px", "border-radius": "6px" }}>shared/pricing.ts</code>, status trial, checkout mock, overlay jika expired.</p>
      </div>

      <div class="card" style={{ padding: "16px", display: "flex", "flex-wrap": "wrap", gap: "12px", "align-items": "center", "justify-content": "space-between", background: expired() ? "#fef2f2" : "#eff6ff", border: expired() ? "1px solid #fecaca" : "1px solid #bfdbfe" }}>
        <div>
          <div style={{ "font-weight": "700", "font-size": "14px", color: expired() ? "#991b1b" : "#1e40af" }}>{expired() ? "Trial berakhir — akses dibatasi" : `Trial aktif — sisa ${d} hari`}</div>
          <div style={{ "font-size": "13px", color: expired() ? "#7f1d1d" : "#3730a3", "margin-top": "4px" }}>
            {expired() ? "Admin hanya bisa buka halaman Tagihan. Karyawan tidak bisa absen sampai berlangganan." : `Berakhir ${new Date(mockCompany.trialEndsAt).toLocaleDateString("id-ID", { dateStyle: "long" })} • Full fitur selama trial.`}
          </div>
        </div>
        <label style={{ display: "flex", gap: "8px", "align-items": "center", "font-size": "13px", "font-weight": "600", cursor: "pointer" }}>
          <input type="checkbox" checked={expired()} onChange={(e) => setExpired(e.currentTarget.checked)} />
          Simulasi expired
        </label>
      </div>

      <Show when={checkoutOk()}>
        <div role="status" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "10px 12px", "border-radius": "10px", "font-size": "13px" }}>{checkoutOk()}</div>
      </Show>

      <div style={{ display: "grid", gap: "14px", "grid-template-columns": "repeat(auto-fit, minmax(260px, 1fr))" }}>
        <For each={PRICING_PLANS}>
          {(plan) => (
            <div class="card" style={{ padding: "20px", display: "flex", "flex-direction": "column", gap: "12px", position: "relative", border: plan.id === "growth" ? "2px solid var(--color-primary)" : "1px solid var(--color-border)" }}>
              <Show when={plan.id === "growth"}>
                <span style={{ position: "absolute", top: "-10px", left: "16px", background: "var(--color-primary)", color: "white", "font-size": "11px", "font-weight": "700", padding: "3px 8px", "border-radius": "999px", "letter-spacing": "0.04em" }}>POPULER</span>
              </Show>
              <div>
                <div style={{ "font-weight": "800", "font-size": "16px" }}>{plan.name}</div>
                <div style={{ "font-size": "13px", color: "var(--color-fg-subtle)" }}>{plan.maxEmployees ? `Hingga ${plan.maxEmployees} karyawan` : "Karyawan tak terbatas"}</div>
              </div>
              <div style={{ "font-size": "22px", "font-weight": "800", "letter-spacing": "-0.02em" }}>{plan.priceLabel}</div>
              <ul style={{ margin: "0", padding: "0 0 0 18px", "font-size": "13px", color: "var(--color-fg-muted)", "line-height": "1.7" }}>
                <For each={plan.features}>{(f) => <li>{f}</li>}</For>
              </ul>
              <button class="btn btn-primary" style={{ width: "100%", "justify-content": "center", "margin-top": "auto" }} onClick={() => checkout(plan.id)}>{plan.cta}</button>
            </div>
          )}
        </For>
      </div>

      <div class="hint">Harga konsisten dengan landing (satu sumber: <code style={{ background: "#f1f5f9", padding: "1px 6px", "border-radius": "6px" }}>packages/shared/src/pricing.ts</code>). Checkout di Fase 3 akan panggil <code style={{ background: "#f1f5f9", padding: "1px 6px", "border-radius": "6px" }}>POST /api/subscription/checkout</code> → Midtrans Snap.</div>
    </div>
  );
}
