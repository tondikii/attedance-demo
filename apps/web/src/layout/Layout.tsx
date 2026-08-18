import { createSignal, Show, type ParentProps } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Sidebar } from "../components/Sidebar";
import { Header } from "../components/Header";
import { TrialBanner } from "../components/TrialBanner";
import { clearSession } from "../lib/auth";
import { mockCompany } from "../mock/data";

export function AppLayout(props: ParentProps) {
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const navigate = useNavigate();

  const logout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ display: "flex", "min-height": "100vh", background: "var(--color-bg)" }}>
      {/* desktop sidebar */}
      <div style={{ display: "none" } as any} />
      <div class="sidebar-desktop" style={{ display: "flex" }}>
        <Sidebar collapsed={false} />
      </div>

      {/* mobile overlay sidebar */}
      <Show when={mobileOpen()}>
        <div class="backdrop" onClick={() => setMobileOpen(false)} />
        <div style={{ position: "fixed", inset: "0 auto 0 0", "z-index": "40", display: "flex" }}>
          <Sidebar collapsed={false} onClose={() => setMobileOpen(false)} />
        </div>
      </Show>

      <div style={{ flex: "1", display: "flex", "flex-direction": "column", "min-width": "0" }}>
        <TrialBanner />
        <Header onMenu={() => setMobileOpen((v) => !v)} />
        {/* secondary bar with logout for demo */}
        <div style={{ padding: "10px 16px", display: "flex", "justify-content": "flex-end", gap: "8px", "border-bottom": "1px solid var(--color-border)", background: "white" }}>
          <span style={{ "font-size": "12px", color: "var(--color-fg-subtle)", "align-self": "center" }}>Mock auth — tanpa API</span>
          <button class="btn btn-ghost btn-sm" onClick={logout}>Keluar</button>
        </div>

        <main style={{ padding: "20px 16px 32px", flex: "1" }}>
          <div style={{ "max-width": "var(--content-max)", margin: "0 auto" }}>
            {props.children}
          </div>
        </main>

        <Show when={mockCompany.trialExpired}>
          <div style={{ position: "fixed", inset: "0", background: "rgba(255,255,255,0.86)", "backdrop-filter": "blur(6px)", display: "grid", "place-items": "center", padding: "20px", "z-index": "50" }}>
            <div class="card" style={{ padding: "28px", "max-width": "520px", width: "100%", "text-align": "center" }}>
              <div style={{ width: "48px", height: "48px", "border-radius": "12px", background: "#fef2f2", color: "#dc2626", display: "grid", "place-items": "center", margin: "0 auto" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9" /><path d="M12 8v6M12 17h.01" /></svg>
              </div>
              <h2 style={{ margin: "14px 0 8px", "font-size": "18px", "font-weight": "800" }}>Trial berakhir</h2>
              <p style={{ color: "var(--color-fg-muted)", "font-size": "13px", "line-height": "1.6", margin: "0 0 16px" }}>
                Masa trial 14 hari telah habis. Pilih paket untuk melanjutkan operasional absensi.
              </p>
              <a href="/billing" class="btn btn-primary" style={{ width: "100%", "justify-content": "center" }}>Lihat Paket & Berlangganan</a>
            </div>
          </div>
        </Show>
      </div>

      <style>{`
        @media (max-width: 900px) { .sidebar-desktop { display: none !important; } }
        @media (min-width: 901px) { .sidebar-desktop { display: flex !important; } }
      `}</style>
    </div>
  );
}
