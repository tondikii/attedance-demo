/**
 * Billing (F-13, mock). Plans come from @attedance/shared PRICING_PLANS.
 * Shows trial status; checkout is a mock CTA (Fase 3 wires Midtrans Snap).
 * When the trial is expired an inline notice appears (the Layout also shows
 * the full-screen overlay on other pages).
 */

import { PRICING_PLANS } from "@attedance/shared";
import { For, Show, createSignal } from "solid-js";
import { AlertIcon, CheckIcon, CreditCardIcon } from "../components/icons";
import { FadeIn } from "../components/motion";
import { showToast } from "../components/toast";
import { mockCompany } from "../mock/data";

export default function Billing() {
  const [selectedPlan, setSelectedPlan] = createSignal<string | null>(null);

  function checkout(planId: string, planName: string): void {
    setSelectedPlan(planId);
    showToast(`Checkout ${planName} (mock) — integrasi Midtrans menyusul di Fase 3`);
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Billing &amp; Langganan</h1>
          <p class="page-subtitle">Kelola paket dan status trial perusahaan Anda</p>
        </div>
      </div>

      <Show when={mockCompany.trialExpired}>
        <div class="trial-status-card mb-md">
          <AlertIcon size={22} />
          <div>
            <div style={{ "font-weight": 700 }}>Trial Anda telah berakhir</div>
            <div style={{ "font-size": "0.85rem" }}>
              Pilih paket di bawah untuk melanjutkan operasional.
            </div>
          </div>
        </div>
      </Show>

      <Show when={!mockCompany.trialExpired}>
        <div class="trial-status-card mb-md">
          <CreditCardIcon size={22} />
          <div>
            <div style={{ "font-weight": 700 }}>
              Masa trial: sisa {mockCompany.trialDaysLeft} hari
            </div>
            <div style={{ "font-size": "0.85rem" }}>
              Semua fitur terbuka selama trial. Pilih paket kapan saja untuk berlangganan.
            </div>
          </div>
        </div>
      </Show>

      <div class="billing-grid">
        <For each={PRICING_PLANS}>
          {(plan) => (
            <div
              classList={{
                "plan-card": true,
                "plan-card-featured": plan.id === "growth",
              }}
            >
              <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between" }}>
                <span class="plan-name">{plan.name}</span>
                <Show when={plan.id === "growth"}>
                  <span class="badge badge-teal">Populer</span>
                </Show>
              </div>
              <div class="plan-price">{plan.priceLabel}</div>
              <span class="hint">
                {plan.maxEmployees === null ? "Karyawan tak terbatas" : `Hingga ${plan.maxEmployees} karyawan`}
              </span>
              <ul class="plan-features">
                <For each={plan.features}>
                  {(feature) => (
                    <li>
                      <CheckIcon size={16} />
                      <span>{feature}</span>
                    </li>
                  )}
                </For>
              </ul>
              <button
                type="button"
                class="btn btn-primary btn-block"
                disabled={selectedPlan() === plan.id}
                onClick={() => checkout(plan.id, plan.name)}
              >
                {selectedPlan() === plan.id ? "Memproses…" : plan.cta}
              </button>
            </div>
          )}
        </For>
      </div>

      <p class="hint mt-lg">
        Pembayaran diproses melalui Midtrans (Snap). Siklus tagihan manual per bulan pada MVP.
        Integrasi pembayaran asli dilakukan di Fase 3.
      </p>
    </FadeIn>
  );
}
