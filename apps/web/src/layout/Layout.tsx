/**
 * App layout: sidebar + header + trial banner + logout bar + main content.
 * When mockCompany.trialExpired, a fixed overlay blocks operational access
 * and links to /billing (F-13 / ARCHITECTURE §13 guards).
 */

import type { JSX } from "solid-js";
import { Show, createSignal } from "solid-js";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { TrialBanner } from "../components/TrialBanner";
import { mockCompany } from "../mock/data";
import { ShieldIcon } from "../components/icons";

export function AppLayout(props: { children?: JSX.Element }) {
  const [mobileOpen, setMobileOpen] = createSignal(false);

  return (
    <div>
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <TrialBanner />

      <div class="app-shell">
        <Header title="" onOpenMobile={() => setMobileOpen(true)} />
        <main style={{ padding: "var(--space-lg)" }}>
          <div class="container page-enter" style={{ "max-width": "1200px", padding: 0 }}>
            {props.children}
          </div>
        </main>
      </div>

      <Show when={mockCompany.trialExpired}>
        <div class="trial-overlay" role="alertdialog" aria-label="Trial berakhir">
          <div class="trial-overlay-card">
            <div style={{ display: "flex", "justify-content": "center", "margin-bottom": "var(--space-md)" }}>
              <ShieldIcon size={40} />
            </div>
            <h2>Trial berakhir</h2>
            <p class="mt-sm" style={{ color: "var(--color-muted-foreground)", "font-size": "0.9rem" }}>
              Masa trial perusahaan Anda telah berakhir. Untuk melanjutkan operasional,
              silakan pilih paket berlangganan.
            </p>
            <a href="/billing" class="btn btn-primary mt-lg">
              Pilih Paket
            </a>
          </div>
        </div>
      </Show>
    </div>
  );
}
