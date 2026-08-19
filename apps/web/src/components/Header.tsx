/**
 * Page header with notification bell and (mobile) menu button.
 */

import { NotificationBell } from "./NotificationBell";
import { MenuIcon } from "./icons";

export function Header(props: { title: string; onOpenMobile: () => void }) {
  return (
    <header class="header">
      <button
        type="button"
        class="btn-icon mobile-menu-btn"
        aria-label="Buka menu"
        onClick={props.onOpenMobile}
      >
        <MenuIcon />
      </button>
      <h1 class="header-title">{props.title}</h1>
      <div class="header-actions">
        <NotificationBell />
      </div>
    </header>
  );
}
