import type { Component } from "solid-js";
import { NotificationBell } from "./NotificationBell";

export const Header: Component<{ onMenu: () => void }> = (props) => {
  return (
    <header
      style={{
        height: "var(--header-h)", background: "rgba(255,255,255,0.9)", "backdrop-filter": "blur(10px)",
        "border-bottom": "1px solid var(--color-border)", display: "flex", "align-items": "center", gap: "12px",
        padding: "0 16px", position: "sticky", top: "0", "z-index": "20",
      }}
    >
      <button
        class="btn btn-ghost btn-icon"
        aria-label="Buka menu"
        onClick={props.onMenu}
        style={{ display: "inline-flex" }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <div style={{ flex: "1" }}>
        <div style={{ "font-weight": "700", "font-size": "13px", color: "var(--color-fg)" }}>Dashboard</div>
        <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>Ringkasan kehadiran hari ini</div>
      </div>
      <NotificationBell />
    </header>
  );
};
