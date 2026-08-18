import { A, useLocation } from "@solidjs/router";
import type { Component } from "solid-js";

const nav: Array<{ label: string; href: string; icon: string }> = [
  { label: "Dashboard", href: "/dashboard", icon: "▦" },
  { label: "Karyawan", href: "/employees", icon: "◐" },
  { label: "Harian", href: "/attendance/daily", icon: "◑" },
  { label: "Bulanan", href: "/attendance/monthly", icon: "▤" },
  { label: "Izin", href: "/leaves", icon: "✉" },
  { label: "Koreksi", href: "/corrections", icon: "✎" },
  { label: "Perusahaan", href: "/settings/company", icon: "⌖" },
  { label: "Tagihan", href: "/billing", icon: "₿" },
];

function Icon({ c }: { c: string }) {
  // minimal inline glyphs; no emoji, pure text geometric so it stays crisp
  return <span style={{ width: "18px", display: "inline-flex", "justify-content": "center", "font-size": "13px", opacity: "0.95" }}>{c}</span>;
}

export const Sidebar: Component<{ collapsed: boolean; onClose?: () => void }> = (props) => {
  const loc = useLocation();
  const isActive = (href: string) => (href === "/dashboard" ? loc.pathname === "/dashboard" : loc.pathname.startsWith(href));
  return (
    <aside
      aria-label="Navigasi utama"
      style={{
        width: "var(--sidebar-w)", "min-height": "100vh", background: "#0f172a", color: "#e2e8f0",
        "border-right": "1px solid rgba(255,255,255,0.06)", display: "flex", "flex-direction": "column",
        position: props.collapsed ? "fixed" : "sticky", top: "0",
        transform: props.collapsed ? "translateX(-100%)" : "none", "z-index": "35",
      }}
    >
      <div style={{ padding: "18px 16px 14px", display: "flex", "align-items": "center", gap: "10px", "border-bottom": "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ width: "34px", height: "34px", "border-radius": "10px", background: "linear-gradient(135deg,#2563eb,#4f46e5)", display: "grid", "place-items": "center", "font-weight": "800", color: "white", "font-size": "14px" }}>A</div>
        <div>
          <div style={{ "font-weight": "800", "letter-spacing": "-0.02em", "font-size": "14px", color: "white" }}>Attedance</div>
          <div style={{ "font-size": "11px", color: "#94a3b8" }}>PT Maju Jaya Abadi</div>
        </div>
      </div>

      <nav style={{ padding: "12px 10px", display: "flex", "flex-direction": "column", gap: "4px", flex: "1" }}>
        {nav.map((item) => (
          <A
            href={item.href}
            onClick={() => props.onClose?.()}
            style={{
              display: "flex", "align-items": "center", gap: "10px",
              padding: "9px 10px", "border-radius": "10px", "font-size": "13px", "font-weight": isActive(item.href) ? "700" : "500",
              background: isActive(item.href) ? "rgba(37,99,235,0.18)" : "transparent",
              color: isActive(item.href) ? "white" : "#cbd5e1",
              border: isActive(item.href) ? "1px solid rgba(99,102,241,0.35)" : "1px solid transparent",
            }}
          >
            <Icon c={item.icon} />
            {item.label}
          </A>
        ))}
      </nav>

      <div style={{ padding: "12px", "border-top": "1px solid rgba(255,255,255,0.07)", display: "flex", "align-items": "center", gap: "10px" }}>
        <div style={{ width: "32px", height: "32px", "border-radius": "999px", background: "#1e293b", display: "grid", "place-items": "center", "font-weight": "700", "font-size": "12px", color: "#e2e8f0" }}>AD</div>
        <div style={{ flex: "1", "min-width": "0" }}>
          <div style={{ "font-size": "13px", "font-weight": "600", color: "white", "white-space": "nowrap", overflow: "hidden", "text-overflow": "ellipsis" }}>Admin</div>
          <div style={{ "font-size": "11px", color: "#94a3b8", "white-space": "nowrap", overflow: "hidden", "text-overflow": "ellipsis" }}>admin@majujaya.id</div>
        </div>
      </div>
    </aside>
  );
};
