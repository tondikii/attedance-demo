import { createSignal, onMount, onCleanup, For, Show } from "solid-js";
import { mockNotifications } from "../mock/data";
import type { MockNotification } from "../mock/data";

export function NotificationBell() {
  const [open, setOpen] = createSignal(false);
  const [items, setItems] = createSignal<MockNotification[]>(mockNotifications.slice();
  let timer: number | undefined;

  const unread = () => items().filter((n) => !n.isRead).length;

  onMount(() => {
    // polling mock every 30s: flip first item unread occasionally to simulate polling
    timer = window.setInterval(() => {
      setItems((prev) => prev.map((n, i) => (i === 0 && Math.random() > 0.6 ? { ...n, isRead: false } : n)));
    }, 30_000);
  });
  onCleanup(() => { if (timer) clearInterval(timer); });

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  const markOne = (id: string) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));

  return (
    <div style={{ position: "relative" }}>
      <button
        aria-label="Notifikasi"
        class="btn btn-ghost btn-icon"
        style={{ position: "relative", background: "white", border: "1px solid var(--color-border)" }}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 9a6 6 0 0 1 12 0c0 7-6 7-6 11H6s-6-4-6-11a6 6 0 0 1 12 0z" /><path d="M9 18a3 3 0 0 0 6 0" /></svg>
        <Show when={unread() > 0}>
          <span style={{ position: "absolute", top: "-4px", right: "-4px", "min-width": "18px", height: "18px", "border-radius": "999px", background: "#dc2626", color: "white", "font-size": "11px", "font-weight": "800", display: "grid", "place-items": "center", padding: "0 4px", border: "2px solid white" }}>{unread()}</span>
        </Show>
      </button>

      <Show when={open()}>
        <div style={{ position: "absolute", right: "0", top: "44px", width: "360px", "max-width": "92vw", background: "white", border: "1px solid var(--color-border)", "border-radius": "14px", "box-shadow": "var(--shadow-lg)", overflow: "hidden", "z-index": "30" }}>
          <div style={{ padding: "12px 14px", display: "flex", "align-items": "center", "justify-content": "space-between", "border-bottom": "1px solid var(--color-border)" }}>
            <div style={{ "font-weight": "700", "font-size": "13px" }}>Notifikasi</div>
            <button class="btn btn-ghost btn-sm" onClick={markAllRead}>Tandai terbaca</button>
          </div>
          <div style={{ "max-height": "380px", overflow: "auto" }}>
            <For each={items()}>
              {(n) => (
                <button
                  onClick={() => markOne(n.id)}
                  style={{
                    width: "100%", "text-align": "left", padding: "12px 14px", display: "flex", gap: "10px",
                    background: n.isRead ? "white" : "#f8fafc", border: "none", cursor: "pointer",
                    "border-bottom": "1px solid #f1f5f9",
                  }}
                >
                  <span style={{ width: "8px", height: "8px", "border-radius": "999px", background: n.isRead ? "#e2e8f0" : "#2563eb", "margin-top": "6px", flex: "0 0 8px" }} />
                  <span style={{ flex: "1", "min-width": "0" }}>
                    <div style={{ "font-weight": n.isRead ? "600" : "700", "font-size": "13px", color: "var(--color-fg)" }}>{n.title}</div>
                    <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)", "line-height": "1.5", "white-space": "nowrap", overflow: "hidden", "text-overflow": "ellipsis" }}>{n.body}</div>
                    <div style={{ "font-size": "11px", color: "#94a3b8", "margin-top": "4px" }}>{new Date(n.createdAt).toLocaleString("id-ID")}</div>
                  </span>
                </button>
              )}
            </For>
          </div>
          <div style={{ padding: "10px 14px", "border-top": "1px solid var(--color-border)", display: "flex", "justify-content": "flex-end" }}>
            <button class="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Tutup</button>
          </div>
        </div>
      </Show>
    </div>
  );
}
