/**
 * Sidebar navigation (desktop fixed, mobile slide-in).
 * Nav items: Dashboard, Karyawan, Kehadiran Harian, Rekap Bulanan,
 * Izin & Sakit, Koreksi, Pengaturan, Billing.
 */

import { A } from "@solidjs/router";
import type { JSX } from "solid-js";
import { For, Show } from "solid-js";
import { clearSession } from "../lib/auth";
import {
  BarChartIcon,
  CalendarIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DashboardIcon,
  FileTextIcon,
  LogoIcon,
  LogoutIcon,
  SettingsIcon,
  UsersIcon,
} from "./icons";

interface NavItem {
  href: string;
  label: string;
  icon: (props: { size?: number }) => JSX.Element;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: DashboardIcon },
  { href: "/employees", label: "Karyawan", icon: UsersIcon },
  { href: "/attendance/daily", label: "Kehadiran Harian", icon: CalendarIcon },
  { href: "/attendance/monthly", label: "Rekap Bulanan", icon: BarChartIcon },
  { href: "/leaves", label: "Izin & Sakit", icon: FileTextIcon },
  { href: "/corrections", label: "Koreksi", icon: CheckCircleIcon },
  { href: "/settings/company", label: "Pengaturan", icon: SettingsIcon },
  { href: "/billing", label: "Billing", icon: CreditCardIcon },
];

export function Sidebar(props: { mobileOpen: () => boolean; onCloseMobile: () => void }) {
  function handleLogout(): void {
    clearSession();
    window.location.href = "/login";
  }

  return (
    <>
      <Show when={props.mobileOpen()}>
        <div class="mobile-scrim" onClick={props.onCloseMobile} />
      </Show>

      <aside
        classList={{
          "sidebar-desktop": true,
          "mobile-open": props.mobileOpen(),
        }}
      >
        <div class="sidebar-brand">
          <LogoIcon size={24} />
          <span>Attedance</span>
        </div>

        <nav class="sidebar-nav" aria-label="Navigasi utama">
          <For each={NAV_ITEMS}>
            {(item) => {
              const Icon = item.icon;
              return (
                <A
                  href={item.href}
                  class="sidebar-link"
                  activeClass="sidebar-link-active"
                  onClick={props.onCloseMobile}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </A>
              );
            }}
          </For>
        </nav>

        <div class="sidebar-logout">
          <button type="button" class="sidebar-link" onClick={handleLogout}>
            <LogoutIcon size={18} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
