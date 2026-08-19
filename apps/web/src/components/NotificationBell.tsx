/**
 * Notification bell with dropdown and unread badge.
 * Polls mock data every 30s (ARCHITECTURE §10: MVP polling 30s) and
 * marks a notification as read when opened from the dropdown.
 */

import { For, Show, createSignal, onCleanup, onMount } from "solid-js";
import { mockNotifications, type MockNotification } from "../mock/data";
import { BellIcon } from "./icons";

function timeAgoLabel(createdAt: string): string {
  const then = new Date(`${createdAt}T00:00:00`);
  const now = new Date();
  const days = Math.floor((now.getTime() - then.getTime()) / 86_400_000);
  if (days <= 0) return "Hari ini";
  if (days === 1) return "Kemarin";
  return `${days} hari lalu`;
}

export function NotificationBell() {
  const [open, setOpen] = createSignal(false);
  const [notifications, setNotifications] = createSignal<MockNotification[]>(mockNotifications);
  let pollingId: number | undefined;

  const unreadCount = () => notifications().filter((n) => !n.isRead).length;

  onMount(() => {
    // Mock polling: re-read the (static) mock list every 30s, as if fetching.
    pollingId = window.setInterval(() => {
      setNotifications([...mockNotifications]);
    }, 30_000);
  });

  onCleanup(() => {
    if (pollingId !== undefined) window.clearInterval(pollingId);
  });

  function toggle(): void {
    setOpen((value) => !value);
  }

  function markRead(id: string): void {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  return (
    <div class="bell-wrap">
      <button
        type="button"
        class="btn-icon"
        aria-label="Notifikasi"
        aria-expanded={open()}
        onClick={toggle}
      >
        <BellIcon />
        <Show when={unreadCount() > 0}>
          <span class="notif-badge">{unreadCount()}</span>
        </Show>
      </button>

      <Show when={open()}>
        <div class="notif-dropdown">
          <div class="notif-list">
            <For
              each={notifications()}
              fallback={<div class="notif-empty">Belum ada notifikasi.</div>}
            >
              {(notification) => (
                <button
                  type="button"
                  classList={{ "notif-item": true, "notif-item-unread": !notification.isRead }}
                  onClick={() => markRead(notification.id)}
                >
                  <div style={{ "flex-shrink": "0" }}>
                    <BellIcon size={16} />
                  </div>
                  <div style={{ "min-width": "0" }}>
                    <div class="notif-title">{notification.title}</div>
                    <div class="notif-body">{notification.body}</div>
                    <div class="notif-time">{timeAgoLabel(notification.createdAt)}</div>
                  </div>
                </button>
              )}
            </For>
          </div>
          <div class="notif-footer">
            <span style={{ "font-size": "0.75rem", color: "var(--color-muted-foreground)" }}>
              Diperbarui setiap 30 detik (mock)
            </span>
          </div>
        </div>
      </Show>
    </div>
  );
}
